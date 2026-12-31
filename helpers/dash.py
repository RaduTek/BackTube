"""YouTube's separate audio and video streams, fetched and cached fragment by fragment.

Each stream is an MP4 that starts with an index (``sidx``) of the fragments that follow:
the size and duration of each. So any moment of a video can be found, and the layout of a
file that combines two streams worked out, before anything else is fetched.

A stream is cached as it is on YouTube. ``<format>.<version>.part.dash`` has gaps where
fragments are missing, and ``.have`` one byte per part that isn't: the header, then each
fragment. Once there are no gaps, the file is renamed to ``<format>.<version>.dash``. Two
workers may fetch the same fragment, which does no harm: they write the same bytes.
"""

from __future__ import annotations

import os
import struct
import threading
from bisect import bisect_right
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Iterator

from logger import logger

Fetch = Callable[[int, int], bytes]  # (start, stop) -> bytes
FetchMany = Callable[[list[tuple[int, int]]], list[bytes]]

_HEADER_GUESS = 16 * 1024
_FRAGMENT_HEADER_GUESS = 4 * 1024
# YouTube is slow to find each header, but refuses many small requests at once (8 were too many),
# and more than about 100 in quick succession: it answers 401, which costs another lookup
_HEADERS_PER_REQUEST = 30
HEADER_REQUESTS = 3
_MAX_HEADER = 4 * 1024 * 1024
_FILL_SIZE = 8 * 1024 * 1024  # YouTube slows down requests for more than 10 MB
_locks = [threading.Lock() for _ in range(64)]


class DashError(Exception):
    """The stream isn't laid out in a way we can use."""


@dataclass(frozen=True, slots=True)
class Fragment:
    time: float      # seconds
    duration: float
    offset: int
    size: int
    sap: int         # the index's description of the random access point it starts with


@dataclass(frozen=True, slots=True)
class Sample:
    time: float      # decoding time in seconds
    offset: float     # from decoding to presentation, in seconds
    is_sync: bool
    data: bytes


# --- boxes ----------------------------------------------------------------------------

def uint32(data: bytes, position: int) -> int:
    return int.from_bytes(data[position:position + 4], 'big')


def boxes(data: bytes, start: int = 0, stop: int | None = None) -> Iterator[tuple[bytes, int, int]]:
    """``(type, start, stop)`` of the boxes in ``data``; the last may stop beyond it."""

    stop = len(data) if stop is None else stop
    while start + 8 <= stop:
        size = uint32(data, start)
        if size < 8:
            raise DashError('Unsupported box size')
        yield bytes(data[start + 4:start + 8]), start, start + size
        start += size


def child(data: bytes, *path: bytes) -> bytes:
    """The box at ``path`` inside the box ``data``."""

    for name in path:
        for kind, start, stop in boxes(data, 8):
            if kind == name:
                data = data[start:stop]
                break
        else:
            raise DashError(f'No {name.decode()} box')
    return data


def _read_index(sidx: bytes, first_offset: int) -> tuple[int, list[Fragment]]:
    """``(timescale, fragments)``; ``first_offset`` is where the index box ends."""

    timescale = uint32(sidx, 16)
    if sidx[8] == 0:
        time, first_offset, position = uint32(sidx, 20), first_offset + uint32(sidx, 24), 28
    else:
        time, skip = struct.unpack('>QQ', sidx[20:36])
        first_offset, position = first_offset + skip, 36
    count = int.from_bytes(sidx[position + 2:position + 4], 'big')
    fragments = []
    for entry in range(position + 4, position + 4 + 12 * count, 12):
        size, duration, sap = struct.unpack('>III', sidx[entry:entry + 12])
        if size >> 31:
            raise DashError('The index refers to other indexes')
        fragments.append(Fragment(time / timescale, duration / timescale, first_offset, size, sap))
        first_offset += size
        time += duration
    if not fragments:
        raise DashError('The index is empty')
    return timescale, fragments


# --- streams --------------------------------------------------------------------------

class Track:
    """One stream of a video, backed by its file in the cache."""

    def __init__(self, folder: Path, name: str, fetch: Fetch, on_complete: Callable[[Track], None] | None = None,
                 fetch_many: FetchMany | None = None):
        self.name = name
        self._label = f'{folder.name}: format {name.split(".")[0]}'  # for the log
        self.path = folder / f'{name}.dash'
        self._part = folder / f'{name}.part.dash'
        self._have_path = folder / f'{name}.have'
        self._fetch = fetch
        self._fetch_many = fetch_many or (lambda ranges: [fetch(*each) for each in ranges])
        self._on_complete = on_complete
        self._have = None
        try:
            self._file = open(self.path, 'rb', buffering=0)
        except FileNotFoundError:
            folder.mkdir(parents=True, exist_ok=True)
            self._file = self._open(self._part)
            self._have = self._open(self._have_path)
            if os.fstat(self._file.fileno()).st_size == 0:
                os.ftruncate(self._have.fileno(), 0)  # left over from a deleted file
            if self.path.exists():  # another request completed it in the meantime
                self._file, self._have = open(self.path, 'rb', buffering=0), None
        self._read_header()

    @staticmethod
    def _open(path: Path):
        return os.fdopen(os.open(path, os.O_RDWR | os.O_CREAT, 0o644), 'r+b', buffering=0)

    # What is in the cache

    def _has_part(self, part: int) -> bool:
        return self._have is None or os.pread(self._have.fileno(), 1, part) == b'\1'

    def _store(self, part: int, offset: int, data: bytes) -> None:
        view = memoryview(data)
        while view:
            written = os.pwrite(self._file.fileno(), view, offset)
            view, offset = view[written:], offset + written
        os.pwrite(self._have.fileno(), b'\1', part)

    def has(self, number: int) -> bool:
        """Whether fragment ``number`` is in the cache."""

        return self._has_part(number + 1)

    def is_complete(self) -> bool:
        return self._have is None or os.pread(self._have.fileno(), len(self.fragments) + 2, 0) \
            == b'\1' * (len(self.fragments) + 1)

    def _finish_if_complete(self) -> None:
        if self._have is None or not self.is_complete():
            return
        try:
            os.replace(self._part, self.path)
        except FileNotFoundError:
            return  # another request was faster
        self._have_path.unlink(missing_ok=True)
        logger.info('%s: all of it is in the cache now', self._label)
        if self._on_complete:
            self._on_complete(self)

    # Contents

    def _read_header(self) -> None:
        cached = self._has_part(0)
        if not cached:
            logger.debug('%s: fetching the header and index', self._label)

        def read(size: int) -> bytes:
            return os.pread(self._file.fileno(), size, 0) if cached else self._fetch(0, size)

        size = _HEADER_GUESS
        while True:
            data = read(size)
            found = {kind: (start, stop) for kind, start, stop in boxes(data) if kind in (b'moov', b'sidx')}
            if b'sidx' in found and found[b'sidx'][1] <= len(data):
                break
            needed = max((stop for _, _, stop in boxes(data)), default=0) + 8
            if b'sidx' in found:
                needed = found[b'sidx'][1]
            if len(data) < size or not size < needed <= _MAX_HEADER:
                raise DashError('The stream has no index at its start')
            size = max(needed, 2 * size)
        if b'moov' not in found:
            raise DashError('The stream has no header')
        self.moov = data[slice(*found[b'moov'])]
        start, stop = found[b'sidx']
        self.timescale, self.fragments = _read_index(data[start:stop], stop)
        self.times = [fragment.time for fragment in self.fragments]
        self.duration = self.fragments[-1].time + self.fragments[-1].duration
        self.size = self.fragments[-1].offset + self.fragments[-1].size
        self.stsd = child(self.moov, b'trak', b'mdia', b'minf', b'stbl', b'stsd')
        self._trex = child(self.moov, b'mvex', b'trex')
        mdhd = child(self.moov, b'trak', b'mdia', b'mdhd')
        if uint32(mdhd, 20 if mdhd[8] == 0 else 28) != self.timescale:
            raise DashError('The index has a timescale of its own')
        if not cached:
            self._store(0, 0, data[:self.fragments[0].offset])

    @property
    def edit_start(self) -> float:
        """The presentation time that playback starts at, in seconds."""

        try:
            elst = child(self.moov, b'trak', b'edts', b'elst')
        except DashError:
            return 0.0
        entry = elst[16:]
        start = struct.unpack('>i', entry[4:8])[0] if elst[8] == 0 else struct.unpack('>q', entry[8:16])[0]
        return max(0, start) / self.timescale

    def index_at(self, time: float) -> int:
        """The number of the fragment that ``time`` is in."""

        return max(0, bisect_right(self.times, time) - 1)

    def read(self, number: int) -> bytes:
        """Fragment ``number``, from the cache or else from YouTube."""

        fragment = self.fragments[number]
        if not self.has(number):
            with _locks[hash((str(self.path), number)) % len(_locks)]:
                if not self.has(number):
                    logger.debug('%s: fetching fragment %d of %d (%.0f-%.0f s)', self._label, number + 1,
                                 len(self.fragments), fragment.time, fragment.time + fragment.duration)
                    data = self._fetch(fragment.offset, fragment.offset + fragment.size)
                    if len(data) != fragment.size:
                        raise DashError('A fragment is incomplete')
                    self._store(number + 1, fragment.offset, data)
                    self._finish_if_complete()
                    return data
        data = os.pread(self._file.fileno(), fragment.size, fragment.offset)
        if len(data) != fragment.size:
            raise DashError('The cached stream is damaged')
        return data

    def fill(self) -> None:
        """Fetch everything that is missing, in larger pieces."""

        number, count = 0, len(self.fragments)
        while number < count:
            first, size = number, 0
            while number < count and not self.has(number) and (
                    number == first or size + self.fragments[number].size <= _FILL_SIZE):
                size += self.fragments[number].size
                number += 1
            if number == first:
                number += 1
                continue
            start = self.fragments[first].offset
            logger.debug('%s: fetching fragments %d-%d of %d, to have all of it',
                         self._label, first + 1, number, count)
            data = self._fetch(start, start + size)
            if len(data) != size:
                raise DashError('A fragment is incomplete')
            for each in range(first, number):
                fragment = self.fragments[each]
                position = fragment.offset - start
                self._store(each + 1, fragment.offset, data[position:position + fragment.size])
        self._finish_if_complete()

    def all_entries(self, executor: ThreadPoolExecutor) -> list[tuple[int, list[Entry]]]:
        """``(where the frames start, frames)`` of every fragment, without fetching the frames.

        ``executor`` makes the requests. Streams that are read at once share it, with
        ``HEADER_REQUESTS`` workers, to stay within what YouTube accepts.
        """

        starts: dict[int, bytes] = {}
        missing = [number for number in range(len(self.fragments)) if not self.has(number)]
        batches = [missing[first:first + _HEADERS_PER_REQUEST]
                   for first in range(0, len(missing), _HEADERS_PER_REQUEST)]

        if missing:
            logger.debug('%s: fetching the frame lists of %d of %d fragments (requests: %d)',
                         self._label, len(missing), len(self.fragments), len(batches))

        def fetch(numbers: list[int]) -> list[bytes]:
            fragments = [self.fragments[number] for number in numbers]
            return self._fetch_many([
                (fragment.offset, fragment.offset + min(_FRAGMENT_HEADER_GUESS, fragment.size))
                for fragment in fragments
            ])

        for numbers, found in zip(batches, executor.map(fetch, batches)):
            starts |= zip(numbers, found)
        return [self._entries(number, starts.get(number)) for number in range(len(self.fragments))]

    def _entries(self, number: int, data: bytes | None) -> tuple[int, list[Entry]]:
        """``data`` is the start of the fragment, if it was fetched already."""

        fragment = self.fragments[number]

        def read(size: int) -> bytes:
            size = min(size, fragment.size)
            if self.has(number):
                return os.pread(self._file.fileno(), size, fragment.offset)
            return self._fetch(fragment.offset, fragment.offset + size)

        data = data or read(_FRAGMENT_HEADER_GUESS)
        size = uint32(data, 0)
        if data[4:8] != b'moof' or size + 8 > fragment.size:
            raise DashError('Expected a fragment to start with its moof box')
        if size + 8 > len(data):
            data = read(size + 8)
        entries = read_entries(data[:size], 0, self._trex)
        # One mdat box with all of the frames in order, and nothing else
        position = size + 8
        for entry in entries:
            if entry.position != position:
                raise DashError('The frames of a fragment have gaps')
            position += entry.size
        if data[size + 4:size + 8] != b'mdat' or position != fragment.size:
            raise DashError('A fragment has more than its frames')
        return size + 8, entries

    def samples(self, number: int) -> list[Sample]:
        """The frames of fragment ``number``."""

        return read_samples(self.read(number), self._trex, self.timescale)


@dataclass(frozen=True, slots=True)
class Entry:
    """What a fragment's header says about a frame. Times are in the stream's timescale."""

    time: int
    duration: int
    offset: int
    is_sync: bool
    position: int  # in the fragment
    size: int


def read_samples(data: bytes, trex: bytes, timescale: int) -> list[Sample]:
    found = list(boxes(data))
    if [kind for kind, _, _ in found].count(b'moof') != 1 or found[-1][2] != len(data):
        raise DashError('Expected one moof box per fragment')
    start, stop = next((start, stop) for kind, start, stop in found if kind == b'moof')
    entries = read_entries(data[start:stop], start, trex)
    if any(entry.position + entry.size > len(data) for entry in entries):
        raise DashError('A frame is outside its fragment')
    return [
        Sample(entry.time / timescale, entry.offset / timescale, entry.is_sync,
               data[entry.position:entry.position + entry.size])
        for entry in entries
    ]


def read_entries(moof: bytes, moof_start: int, trex: bytes) -> list[Entry]:
    """The frames that a ``moof`` box lists; ``moof_start`` is its position in the fragment."""

    traf = child(moof, b'traf')
    duration, size, flags = uint32(trex, 20), uint32(trex, 24), uint32(trex, 28)
    time = 0
    position = moof_start + len(moof) + 8
    entries = []
    for kind, start, _ in boxes(traf, 8):
        options = uint32(traf, start + 8) & 0xFFFFFF
        cursor = start + 16
        if kind == b'tfhd':
            if options & 0x1:
                raise DashError('Fragments refer to absolute positions')
            cursor += 4 if options & 0x2 else 0
            if options & 0x8:
                duration, cursor = uint32(traf, cursor), cursor + 4
            if options & 0x10:
                size, cursor = uint32(traf, cursor), cursor + 4
            if options & 0x20:
                flags = uint32(traf, cursor)
        elif kind == b'tfdt':
            time = int.from_bytes(traf[start + 12:start + (16 if traf[start + 8] == 0 else 20)], 'big')
        elif kind == b'trun':
            first_flags = None
            if options & 0x1:
                position, cursor = moof_start + uint32(traf, cursor), cursor + 4
            if options & 0x4:
                first_flags, cursor = uint32(traf, cursor), cursor + 4
            for number in range(uint32(traf, start + 12)):
                sample_duration, sample_size, sample_flags, offset = duration, size, flags, 0
                if number == 0 and first_flags is not None:
                    sample_flags = first_flags
                if options & 0x100:
                    sample_duration, cursor = uint32(traf, cursor), cursor + 4
                if options & 0x200:
                    sample_size, cursor = uint32(traf, cursor), cursor + 4
                if options & 0x400:
                    sample_flags, cursor = uint32(traf, cursor), cursor + 4
                if options & 0x800:
                    offset, cursor = struct.unpack('>i', traf[cursor:cursor + 4])[0], cursor + 4
                entries.append(Entry(time, sample_duration, offset, not sample_flags & 0x10000,
                                     position, sample_size))
                position += sample_size
                time += sample_duration
    if not entries:
        raise DashError('A fragment is empty')
    return entries
