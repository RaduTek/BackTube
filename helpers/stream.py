"""Playing a video while it is still being fetched from YouTube.

``/get_video`` sends the player on to a file under ``/media/<video id>/`` that doesn't
exist. Its name says what it is made of, so any worker can produce any part of it::

    stream_134.<version>_140.<version>.mp4    paced_134.<version>_140.<version>.flv

- **Fragmented MP4** (``stream_...mp4``), for modern browsers: the fragments of both streams
  (``helpers/dash.py``), taking turns, under a common header. Their sizes are known in
  advance, so the file has a size and can be read from any position.
- **Ordinary MP4** (``paced_...mp4``), for everything else: Windows Media Player doesn't play the
  above. The header lists every frame, so the header of each fragment is fetched before
  playback starts, several with each request.
- **FLV**: the same frames in the tags the Flash players want. They seek by asking for
  the stream from a time (``begin``), so it can only be read from its start.

What is ``paced`` is fetched just ahead of playback. Not so for those browsers: to seek in a fragmented
MP4, they read on until they reach the position, which would take too long.

Once both streams are complete, they become an ordinary saved MP4.
"""

from __future__ import annotations

import fcntl
import os
import re
import struct
import subprocess
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from dataclasses import dataclass
from itertools import accumulate, groupby
from pathlib import Path
from typing import Callable, Iterator

from werkzeug.wrappers import Request, Response

from logger import logger
from . import flv, sources
from .dash import HEADER_REQUESTS, DashError, Entry, Sample, Track, boxes, child, uint32

# Paced streams: this much right away, then so many times as fast as it plays
BURST_SECONDS = 20
PACE = 1.5

_STREAM = r'(\d+(?:-\w+)?\.\d+)'
_NAME = re.compile(rf'(stream|paced)_{_STREAM}_{_STREAM}\.(mp4|flv)')
_VIDEO_ID = re.compile(r'[\w-]+')

StreamError = (DashError, sources.SourceError)


@dataclass(frozen=True, slots=True)
class Name:
    """The name of a file that is made while it is sent."""

    video: str      # "<format>.<version>"
    audio: str
    paced: bool
    container: str  # "mp4" or "flv"

    def __str__(self) -> str:
        return f'{"paced" if self.paced else "stream"}_{self.video}_{self.audio}.{self.container}'

    @classmethod
    def parse(cls, name: str) -> Name | None:
        match = _NAME.fullmatch(name)
        return cls(match[2], match[3], match[1] == 'paced', match[4]) if match else None


def parse_path(path: str) -> tuple[str, Name] | None:
    """``(video id, name)`` if a path under ``/media`` is of such a file."""

    video_id, _, file_name = path.partition('/')
    name = Name.parse(file_name)
    return (video_id, name) if name and _VIDEO_ID.fullmatch(video_id) else None


def open_track(folder: Path, video_id: str, name: str,
               on_complete: Callable[[Track], None] | None = None) -> Track:
    format_id, version = name.split('.')
    return Track(
        folder, name,
        lambda start, stop: sources.fetch(video_id, format_id, version, start, stop),
        on_complete,
        lambda ranges: sources.fetch_many(video_id, format_id, version, ranges),
    )


def check(video: Track, audio: Track, name: Name) -> None:
    """Raise ``DashError`` unless the streams can be played. Fetches what playing needs first."""

    frame = video.samples(0)[0]
    if not frame.is_sync or not _is_idr(frame.data) or abs(video.duration - audio.duration) > 5:
        raise DashError('The streams have an unexpected structure')
    audio.samples(0)
    _avc_config(video), _aac_config(audio)
    if name.paced and name.container == 'mp4':
        OrdinaryMp4(video, audio)


class _Pacer:
    """Holds back what a player doesn't need yet, unless it is in the cache."""

    def __init__(self, enabled: bool):
        self._enabled = enabled
        self._start: tuple[float, float] | None = None

    def wait(self, media_time: float, is_cached: bool) -> None:
        if not self._enabled:
            return
        now = time.monotonic()
        if self._start is None:
            self._start = (media_time, now)
        ahead = media_time - self._start[0] - BURST_SECONDS
        delay = ahead / PACE - (now - self._start[1])
        if delay > 0 and not is_cached:
            time.sleep(delay)


# --- MP4 ------------------------------------------------------------------------------

def _box(kind: bytes, body: bytes) -> bytes:
    return struct.pack('>I4s', 8 + len(body), kind) + body


def _with_track_id(box: bytes, position: int, track_id: int) -> bytes:
    return box[:position] + track_id.to_bytes(4, 'big') + box[position + 4:]


def _trak(track: Track, track_id: int) -> bytes:
    trak = child(track.moov, b'trak')
    for kind, start, _ in boxes(trak, 8):
        if kind == b'tkhd':
            return _with_track_id(trak, start + (20 if trak[start + 8] == 0 else 28), track_id)
    raise DashError('No tkhd box')


def _renumbered(fragment: bytes, track_id: int, sequence: int) -> bytes:
    """A fragment as part of the combined file. Its size stays the same."""

    data = bytearray(fragment)
    for kind, start, stop in boxes(data):
        if kind != b'moof':
            continue
        for kind, inner, inner_stop in boxes(data, start + 8, stop):
            if kind == b'mfhd':
                data[inner + 12:inner + 16] = sequence.to_bytes(4, 'big')
            elif kind == b'traf':
                for kind, box, _ in boxes(data, inner + 8, inner_stop):
                    if kind == b'tfhd':
                        data[box + 12:box + 16] = track_id.to_bytes(4, 'big')
        break
    return bytes(data)


def _in_turns(video: Track, audio: Track) -> Iterator[tuple[Track, int]]:
    """The fragments of both streams, by number: each of the video, then the audio up to the next."""

    next_audio = 0
    for number in range(len(video.fragments)):
        yield video, number
        is_last = number + 1 == len(video.fragments)
        while next_audio < len(audio.fragments) and (
                is_last or audio.times[next_audio] < video.times[number + 1]):
            yield audio, next_audio
            next_audio += 1


@dataclass(frozen=True, slots=True)
class _Part:
    position: int  # in the file
    size: int
    track: Track
    number: int    # of the fragment


class _Mp4:
    """A header, then something of each fragment."""

    header: bytes
    parts: list[_Part]

    @property
    def size(self) -> int:
        return self.parts[-1].position + self.parts[-1].size

    def _data(self, sequence: int, part: _Part) -> bytes:
        raise NotImplementedError

    def read(self, start: int, stop: int, paced: bool) -> Iterator[bytes]:
        pacer = _Pacer(paced)
        pending = self.header[start:stop]
        for sequence, part in enumerate(self.parts, 1):
            if part.position >= stop:
                break
            if part.position + part.size <= start:
                continue
            pacer.wait(part.track.times[part.number], part.track.has(part.number))
            data = self._data(sequence, part)
            # The header goes along with the first part, so that an error can still be reported
            yield pending + data[max(0, start - part.position):stop - part.position]
            pending = b''
        if pending:
            yield pending


class FragmentedMp4(_Mp4):
    def __init__(self, video: Track, audio: Track):
        order = list(_in_turns(video, audio))
        sizes = []  # of each video fragment along with the audio after it
        for track, number in order:
            if track is video:
                sizes.append(0)
            sizes[-1] += track.fragments[number].size
        index = [
            struct.pack('>III', size, round(fragment.duration * video.timescale), fragment.sap)
            for size, fragment in zip(sizes, video.fragments)
        ]

        mvex = child(video.moov, b'mvex')
        durations = b''.join(mvex[start:stop] for kind, start, stop in boxes(mvex, 8) if kind == b'mehd')
        defaults = b''.join(
            _with_track_id(child(track.moov, b'mvex', b'trex'), 12, track_id)
            for track, track_id in ((video, 1), (audio, 2))
        )
        self.header = (
            _box(b'ftyp', b'iso6\0\0\0\0iso6mp41')
            + _box(b'moov', child(video.moov, b'mvhd') + _trak(video, 1) + _trak(audio, 2)
                   + _box(b'mvex', durations + defaults))
            + _box(b'sidx', struct.pack('>IIIIIHH', 0, 1, video.timescale, 0, 0, 0, len(index)) + b''.join(index))
        )
        self._video = video
        self.parts = []
        position = len(self.header)
        for track, number in order:
            size = track.fragments[number].size
            self.parts.append(_Part(position, size, track, number))
            position += size

    def _data(self, sequence: int, part: _Part) -> bytes:
        return _renumbered(part.track.read(part.number), 1 if part.track is self._video else 2, sequence)


def _full_box(kind: bytes, body: bytes, version: int = 0) -> bytes:
    return _box(kind, bytes([version, 0, 0, 0]) + body)


def _table(kind: bytes, rows: list[tuple[int, ...]], version: int = 0) -> bytes:
    """A box that is a list of rows of 32-bit numbers."""

    numbers = [number for row in rows for number in row]
    signed = 'i' if version else 'I'
    return _full_box(kind, struct.pack(f'>I{len(numbers)}{signed}', len(rows), *numbers), version)


def _runs(values: list[int]) -> list[tuple[int, int]]:
    """``(count, value)`` of each run of equal values."""

    return [(len(list(group)), value) for value, group in groupby(values)]


def _with_duration(box: bytes, duration: int) -> bytes:
    """An ``mvhd`` or ``mdhd`` box with its duration set."""

    if box[8]:
        return box[:32] + duration.to_bytes(8, 'big') + box[40:]
    return box[:24] + duration.to_bytes(4, 'big') + box[28:]


def _replaced(box: bytes, replacements: dict[bytes, bytes]) -> bytes:
    return _box(box[4:8], b''.join(
        replacements.get(kind, box[start:stop]) for kind, start, stop in boxes(box, 8)
    ))


class OrdinaryMp4(_Mp4):
    """An MP4 whose header lists every frame, as any player expects.

    The header is kept in a file, next to the size of each fragment's own.
    """

    def __init__(self, video: Track, audio: Track):
        order = list(_in_turns(video, audio))
        path = video.path.parent / f'{video.name}_{audio.name}.index'
        try:
            data = path.read_bytes()
        except FileNotFoundError:
            with _only_one(path.with_suffix('.lock')):
                if path.exists():  # another request was making it
                    data = path.read_bytes()
                else:
                    label = f'{path.parent.name}: the list of frames for an ordinary MP4'
                    logger.info('%s: making it (%d fragments)', label, len(order))
                    started = time.monotonic()
                    data = self._make(video, audio, order)
                    _write(path, data)
                    logger.info('%s: done in %.1f s', label, time.monotonic() - started)
        skips = struct.unpack(f'>{len(order)}I', data[:4 * len(order)])
        self.header = data[4 * len(order):]
        self._skips = {}
        self.parts = []
        position = len(self.header)
        for (track, number), skip in zip(order, skips):
            size = track.fragments[number].size - skip
            self._skips[position] = skip
            self.parts.append(_Part(position, size, track, number))
            position += size

    def _data(self, sequence: int, part: _Part) -> bytes:
        return part.track.read(part.number)[self._skips[part.position]:]

    @classmethod
    def _make(cls, video: Track, audio: Track, order: list[tuple[Track, int]]) -> bytes:
        with ThreadPoolExecutor(HEADER_REQUESTS) as requests, ThreadPoolExecutor(1) as executor:
            audio_entries = executor.submit(audio.all_entries, requests)
            entries = {id(video): video.all_entries(requests), id(audio): audio_entries.result()}
        found = [entries[id(track)][number] for track, number in order]
        skips = [skip for skip, _ in found]
        sizes = [track.fragments[number].size - skip for (track, number), skip in zip(order, skips)]
        media_size = sum(sizes)
        is_large = media_size > 0xF0000000  # leaves room for the header

        def make(first_position: int) -> bytes:
            positions = [first_position + size for size in accumulate(sizes, initial=0)]
            traks, durations = [], []
            for track_id, track in ((1, video), (2, audio)):
                chunks = [(positions[i], found[i][1]) for i, (owner, _) in enumerate(order) if owner is track]
                trak, duration = cls._trak(track, track_id, chunks, uint32(mvhd, 28 if mvhd[8] else 20), is_large)
                traks.append(trak)
                durations.append(duration)
            header = _with_duration(mvhd, max(durations))[:-4] + (3).to_bytes(4, 'big')  # the next track ID
            mdat = struct.pack('>I4sQ', 1, b'mdat', 16 + media_size) if is_large \
                else struct.pack('>I4s', 8 + media_size, b'mdat')
            return (_box(b'ftyp', b'mp42\0\0\0\0mp42isomavc1')
                    + _box(b'moov', header + b''.join(traks)) + mdat)

        mvhd = child(video.moov, b'mvhd')
        size = len(make(0))  # doesn't depend on the positions
        return struct.pack(f'>{len(skips)}I', *skips) + make(size)

    @staticmethod
    def _trak(track: Track, track_id: int, chunks: list[tuple[int, list[Entry]]],
              movie_timescale: int, is_large: bool) -> tuple[bytes, int]:
        """``(trak box, duration)``, the latter in ``movie_timescale``."""

        entries = [entry for _, chunk in chunks for entry in chunk]
        duration = sum(entry.duration for entry in entries)
        edit_start = round(track.edit_start * track.timescale)
        end = max(entry.time + entry.offset + entry.duration for entry in entries)
        shown = round((end - edit_start) * movie_timescale / track.timescale)

        tables = [
            child(track.moov, b'trak', b'mdia', b'minf', b'stbl', b'stsd'),
            _table(b'stts', _runs([entry.duration for entry in entries])),
        ]
        if any(entry.offset for entry in entries):
            is_signed = any(entry.offset < 0 for entry in entries)
            tables.append(_table(b'ctts', _runs([entry.offset for entry in entries]), int(is_signed)))
        if not all(entry.is_sync for entry in entries):
            tables.append(_table(b'stss', [(i,) for i, entry in enumerate(entries, 1) if entry.is_sync]))
        lengths = [len(chunk) for _, chunk in chunks]
        tables += [
            _table(b'stsc', [(i, length, 1) for i, length in enumerate(lengths, 1)
                             if i == 1 or length != lengths[i - 2]]),
            _full_box(b'stsz', struct.pack(f'>II{len(entries)}I', 0, len(entries), *(e.size for e in entries))),
            _full_box(b'co64', struct.pack(f'>I{len(chunks)}Q', len(chunks), *(p for p, _ in chunks)))
            if is_large else _table(b'stco', [(position,) for position, _ in chunks]),
        ]

        trak = _trak(track, track_id)
        tkhd = child(trak, b'tkhd')
        at = 36 if tkhd[8] else 28
        tkhd = tkhd[:at] + shown.to_bytes(8 if tkhd[8] else 4, 'big') + tkhd[at + (8 if tkhd[8] else 4):]
        mdia = child(trak, b'mdia')
        minf = _replaced(child(mdia, b'minf'), {b'stbl': _box(b'stbl', b''.join(tables))})
        return _replaced(trak, {
            b'tkhd': tkhd,
            b'edts': _box(b'edts', _table(b'elst', [(shown, edit_start, 0x10000)])),
            b'mdia': _replaced(mdia, {b'mdhd': _with_duration(child(mdia, b'mdhd'), duration), b'minf': minf}),
        }), shown


@contextmanager
def _only_one(path: Path) -> Iterator[None]:
    """Wait until no other request, in any worker, is in a block with the same lock file."""

    with open(path, 'w') as file:
        fcntl.flock(file, fcntl.LOCK_EX)  # until the file is closed
        yield


def _write(path: Path, data: bytes) -> None:
    """Write a file under a temporary name first, so other requests never see a partial one."""

    handle, temp_name = tempfile.mkstemp(prefix=f'{path.stem}.', suffix='.part', dir=path.parent)
    with os.fdopen(handle, 'wb') as file:
        file.write(data)
    os.replace(temp_name, path)


# --- FLV ------------------------------------------------------------------------------

_VIDEO_TAG_SIZE = 11 + 5 + 4  # besides the frame itself
_AUDIO_TAG_SIZE = 11 + 2 + 4
_MIN_PADDING = 64
_PADDING_SIZE = 1024 * 1024


def _tag(kind: int, milliseconds: int, body: bytes) -> bytes:
    return b''.join((
        bytes([kind]), len(body).to_bytes(3, 'big'),
        (milliseconds & 0xFFFFFF).to_bytes(3, 'big'), bytes([milliseconds >> 24, 0, 0, 0]),
        body, (11 + len(body)).to_bytes(4, 'big'),
    ))


def _is_idr(frame: bytes) -> bool:
    return flv._has_idr(frame, 0, len(frame), 4)


def _avc_config(video: Track) -> bytes:
    position = video.stsd.find(b'avcC') - 4
    if position < 0:
        raise DashError('Not an H.264 stream')
    config = video.stsd[position + 8:position + uint32(video.stsd, position)]
    if len(config) < 7 or config[4] & 0x03 != 3:
        raise DashError('Unsupported H.264 configuration')
    return config


def _aac_config(audio: Track) -> bytes:
    """The AudioSpecificConfig: descriptor 5 in descriptor 4 in descriptor 3 of ``esds``."""

    position = audio.stsd.find(b'esds') + 8
    if position < 8:
        raise DashError('Not an AAC stream')
    data = audio.stsd
    for tag, skip in ((3, 3), (4, 13), (5, 0)):
        if position >= len(data) or data[position] != tag:
            raise DashError('Unsupported AAC configuration')
        position += 1
        size = 0
        while True:
            byte = data[position]
            size = size << 7 | byte & 0x7F
            position += 1
            if not byte & 0x80:
                break
        if tag == 5:
            return data[position:position + size]
        position += skip
    raise DashError('Unsupported AAC configuration')


def _metadata(video: Track, frame_rate: float, start: float | None) -> bytes:
    # VisualSampleEntry: width and height
    width, height = struct.unpack('>HH', video.stsd[16 + 32:16 + 36])
    values: list[tuple[bytes, float]] = [
        (b'duration', video.duration), (b'width', width), (b'height', height),
        (b'framerate', frame_rate),  # without it, Ruffle shows no picture
        (b'videocodecid', 7), (b'audiocodecid', 10),
    ]
    count = len(values)
    body = b''.join(len(name).to_bytes(2, 'big') + name + struct.pack('>Bd', 0, value) for name, value in values)
    if start is not None:  # see helpers/flv.py
        count += 2
        body += (b'\x00\x12requiresTimeOffset\x01\x01'
                 + b'\x00\x09starttime\x00' + struct.pack('>d', start))
    return _tag(flv._SCRIPT, 0, b'\x02\x00\x0aonMetaData\x08' + count.to_bytes(4, 'big') + body + b'\x00\x00\x09')


def _padding(size: int) -> Iterator[bytes]:
    """``size`` bytes (at least ``_MIN_PADDING``) of script data that players ignore."""

    head = b'\x02\x00\x09onPadding\x0c'  # a long string, with a 32-bit length
    while size:
        part = size if size < _PADDING_SIZE + _MIN_PADDING else _PADDING_SIZE
        length = part - 15 - len(head) - 4
        yield _tag(flv._SCRIPT, 0, head + length.to_bytes(4, 'big') + b' ' * length)
        size -= part


class LiveFlv:
    """An FLV from the last keyframe at or before ``begin`` seconds.

    Its exact size would take the number of frames in fragments that aren't there yet.
    ``size`` is a little more than needed, and the end is filled up with padding.
    """

    def __init__(self, video: Track, audio: Track, begin: float):
        self._video, self._audio = video, audio
        number = video.index_at(begin)
        while True:
            frames = video.samples(number)
            keys = [i for i, frame in enumerate(frames)
                    if frame.is_sync and (frame.time <= begin or not i) and _is_idr(frame.data)]
            if keys or not number:
                break
            number -= 1
        self._frames = frames[keys[-1] if keys else 0:]
        self._number = number
        self.start = self._frames[0].time
        # Presentation starts at each stream's edit. Moving the audio by the difference
        # keeps both in sync without negative times.
        self._audio_shift = video.edit_start - audio.edit_start
        self._audio_number = audio.index_at(max(0.0, self.start - self._audio_shift))
        self._audio_frames = [frame for frame in audio.samples(self._audio_number)
                              if frame.time + self._audio_shift >= self.start]

        frame_rate = len(frames) / video.fragments[number].duration
        audio_rate = len(audio.samples(0)) / audio.fragments[0].duration
        self._head = (
            flv._FILE_HEADER
            + _metadata(video, frame_rate, self.start if begin > 0 else None)
            + _tag(flv._VIDEO, 0, b'\x17\x00\x00\x00\x00' + _avc_config(video))
            + _tag(flv._AUDIO, 0, b'\xaf\x00' + _aac_config(audio))
        )
        self.size = (
            len(self._head) + _MIN_PADDING
            + self._estimate(video, number, self._frames, frame_rate, _VIDEO_TAG_SIZE)
            + self._estimate(audio, self._audio_number, self._audio_frames, audio_rate, _AUDIO_TAG_SIZE)
        )

    @staticmethod
    def _estimate(track: Track, number: int, frames: list[Sample], rate: float, tag_size: int) -> int:
        """At least the size of a stream's tags: ``frames``, and the fragments after ``number``.

        The fragments' own headers, which FLV doesn't have, leave extra room for frame
        rates that vary.
        """

        rest = track.fragments[number + 1:]
        return (
            sum(len(frame.data) + tag_size for frame in frames)
            + sum(fragment.size for fragment in rest)
            + int(tag_size * (1.25 * rate * sum(fragment.duration for fragment in rest) + len(rest)))
        )

    def _audio_tags(self) -> Iterator[tuple[float, bytes]]:
        frames, number = self._audio_frames, self._audio_number
        while True:
            for frame in frames:
                shown = frame.time + self._audio_shift
                yield shown, _tag(flv._AUDIO, self._milliseconds(shown), b'\xaf\x01' + frame.data)
            number += 1
            if number >= len(self._audio.fragments):
                return
            frames = self._audio.samples(number)

    def _milliseconds(self, moment: float) -> int:
        return max(0, round((moment - self.start) * 1000))

    def _tags(self, paced: bool) -> Iterator[bytes]:
        pacer = _Pacer(paced)
        pacer.wait(self.start, True)
        audio = self._audio_tags()
        next_audio = next(audio, None)
        frames, number = self._frames, self._number
        pending = [self._head]
        while True:
            for frame in frames:
                while next_audio and next_audio[0] <= frame.time:
                    pending.append(next_audio[1])
                    next_audio = next(audio, None)
                pending.append(_tag(
                    flv._VIDEO, self._milliseconds(frame.time),
                    (b'\x17\x01' if frame.is_sync else b'\x27\x01')
                    + (round(frame.offset * 1000) & 0xFFFFFF).to_bytes(3, 'big') + frame.data,
                ))
            yield b''.join(pending)
            pending = []
            number += 1
            if number >= len(self._video.fragments):
                break
            pacer.wait(self._video.times[number], self._video.has(number))
            frames = self._video.samples(number)
        while next_audio:
            pending.append(next_audio[1])
            next_audio = next(audio, None)
        yield b''.join(pending)

    def read(self, paced: bool) -> Iterator[bytes]:
        remaining = self.size
        for data in self._tags(paced):
            remaining -= len(data)
            if remaining < _MIN_PADDING:
                raise DashError('The FLV is larger than estimated')
            yield data
        yield from _padding(remaining)


# --- responses ------------------------------------------------------------------------

def _body(chunks: Iterator[bytes], label: str, on_close: Callable[[], None]) -> Iterator[bytes]:
    sent, started = 0, time.monotonic()
    try:
        for chunk in chunks:
            yield chunk
            sent += len(chunk)
    except StreamError as error:
        # The headers are gone; ending early tells the player that something is missing
        logger.error('Stopped sending %s: %s', label, error)
        raise
    finally:
        logger.debug('Sent %.1f KB of %s in %.1f s', sent / 1024, label, time.monotonic() - started)
        on_close()


def _primed(chunks: Iterator[bytes]) -> Iterator[bytes]:
    """The same chunks, the first of them made right away, so that its errors are raised here."""

    first = next(chunks, b'')

    def rest() -> Iterator[bytes]:
        yield first
        yield from chunks

    return rest()


def mp4_response(video: Track, audio: Track, name: Name, request: Request, on_close: Callable[[], None]) -> Response:
    combined = OrdinaryMp4(video, audio) if name.paced else FragmentedMp4(video, audio)
    start, stop, status = 0, combined.size, 200
    headers = {'Accept-Ranges': 'bytes', 'ETag': f'"{name}"'}
    if request.range:
        wanted = request.range.range_for_length(combined.size)
        if wanted is None:
            return Response(status=416, headers={'Content-Range': f'bytes */{combined.size}'})
        start, stop = wanted
        status = 206
        headers['Content-Range'] = f'bytes {start}-{stop - 1}/{combined.size}'
    headers['Content-Length'] = str(stop - start)
    label = f'{video.path.parent.name}/{name}'
    logger.debug('%s %s: bytes %d-%d of %d (asked for: %s)', request.method, label, start, stop - 1,
                 combined.size, request.headers.get('Range', 'everything'))
    if request.method == 'HEAD':
        return Response(status=status, mimetype='video/mp4', headers=headers)
    chunks = _primed(combined.read(start, stop, name.paced))
    return Response(_body(chunks, label, on_close), status, mimetype='video/mp4', headers=headers)


def flv_response(video: Track, audio: Track, name: Name, begin_ms: int, on_close: Callable[[], None]) -> Response:
    live = LiveFlv(video, audio, begin_ms / 1000)
    label = f'{video.path.parent.name}/{name}'
    logger.debug('Sending %s from %.1f s', label, begin_ms / 1000)
    return Response(
        _body(_primed(live.read(name.paced)), label, on_close),
        mimetype=flv.MIMETYPE, headers={'Content-Length': str(live.size)},
    )


# --- saving ---------------------------------------------------------------------------

def remux(tracks: list[Track], target: Path) -> None:
    """Make an ordinary MP4 (or M4A) of complete streams."""

    logger.info('%s: making %s with ffmpeg', target.parent.name, target.name)
    # Written under a temporary name, so other requests never see a partial file.
    handle, temp_name = tempfile.mkstemp(prefix=f'{target.stem}.', suffix='.mp4.part', dir=target.parent)
    os.close(handle)
    try:
        command = ['ffmpeg', '-v', 'error', '-nostdin', '-y']
        for track in tracks:
            command += ['-i', str(track.path)]
        for number in range(len(tracks)):
            command += ['-map', str(number)]
        result = subprocess.run(
            [*command, '-c', 'copy', '-movflags', '+faststart', '-f', 'mp4', temp_name],
            capture_output=True, text=True,
        )
        if result.returncode != 0:
            raise DashError(f'ffmpeg failed: {result.stderr.strip()[-500:]}')
        os.chmod(temp_name, 0o644)
        os.replace(temp_name, target)
    except FileNotFoundError as error:
        raise DashError('ffmpeg is not installed') from error
    finally:
        Path(temp_name).unlink(missing_ok=True)


_saving: set[Path] = set()
_saving_lock = threading.Lock()


def save_in_background(tracks: list[Track], target: Path, on_saved: Callable[[], None]) -> None:
    """Save complete streams as ``target``, unless that is done or under way."""

    if target.exists() or not all(track.is_complete() for track in tracks):
        return
    with _saving_lock:
        if target in _saving:
            return
        _saving.add(target)

    def run() -> None:
        try:
            remux(tracks, target)
            on_saved()
        except Exception:
            logger.exception('Could not save %s', target)
        finally:
            with _saving_lock:
                _saving.discard(target)

    threading.Thread(target=run, name=f'save-{target.name}').start()
