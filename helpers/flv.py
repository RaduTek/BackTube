"""FLV copies of downloaded videos, for the 2012 Flash player.

The player streams plain FLV over HTTP. The downloads are H.264/AAC MP4s, which
FLV can hold as they are, so an FLV is a quick remux (no transcoding) stored next
to its MP4. It isn't registered in the media store: cleanup removes it as an
unknown file and the next request makes it again.

To seek past what it has loaded, the player requests the stream again with
``begin=<milliseconds>``. :func:`open_at` answers with the FLV header, the
metadata and codec setup tags, and then the file from the last keyframe at or
before that time (an IDR frame, where decoding can start). The slice's timestamps
restart at zero, because Ruffle's stream clock does too. ``requiresTimeOffset`` and
``starttime`` in the metadata tell the player which time that zero stands for.
"""

from __future__ import annotations

import mmap
import os
import struct
import subprocess
import tempfile
from bisect import bisect_right
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Iterator

from logger import logger

MIMETYPE = 'video/x-flv'

# 9-byte header (audio and video present) + size of the (absent) previous tag
_FILE_HEADER = b'FLV\x01\x05\x00\x00\x00\x09\x00\x00\x00\x00'
_FILE_HEADER_SIZE = len(_FILE_HEADER)
_TAG_HEADER_SIZE = 11
_TAG_TRAILER_SIZE = 4
_AUDIO, _VIDEO, _SCRIPT = 8, 9, 18
_CODEC_AVC, _CODEC_AAC = 7, 10
_CHUNK = 256 * 1024


class FlvError(Exception):
    """The FLV could not be made or read."""


@dataclass(frozen=True, slots=True)
class FlvIndex:
    metadata: bytes                    # body of the onMetaData tag
    codec_setup: bytes                 # AVC and AAC configuration tags
    keyframe_times: tuple[int, ...]    # milliseconds
    keyframe_offsets: tuple[int, ...]  # byte offset of each keyframe's tag
    end: int                           # end of the last complete tag


def ensure(mp4: Path) -> Path:
    """Return the FLV next to ``mp4``, remuxing it if missing or out of date."""

    flv = mp4.with_suffix('.flv')
    try:
        if flv.stat().st_mtime_ns >= mp4.stat().st_mtime_ns:
            return flv
    except FileNotFoundError:
        pass

    # Written under a temporary name, so other requests never see a partial file.
    handle, temp_name = tempfile.mkstemp(prefix=f'{flv.stem}.', suffix='.flv.part', dir=flv.parent)
    os.close(handle)
    try:
        logger.info('Remuxing %s to FLV', mp4)
        result = subprocess.run(
            ['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', str(mp4),
             '-map', '0:v:0', '-map', '0:a:0?', '-c', 'copy', '-f', 'flv', temp_name],
            capture_output=True, text=True,
        )
        if result.returncode != 0:
            raise FlvError(f'ffmpeg failed: {result.stderr.strip()[-500:]}')
        os.chmod(temp_name, 0o644)
        os.replace(temp_name, flv)
    except FileNotFoundError as error:
        raise FlvError('ffmpeg is not installed') from error
    finally:
        Path(temp_name).unlink(missing_ok=True)
    return flv


def read_index(flv: Path) -> FlvIndex:
    stat = flv.stat()
    return _read_index(str(flv), stat.st_mtime_ns, stat.st_size)


@lru_cache(maxsize=64)
def _read_index(path: str, _mtime_ns: int, size: int) -> FlvIndex:
    if size < _FILE_HEADER_SIZE:
        raise FlvError(f'{path} is not an FLV file')
    times: list[int] = []
    offsets: list[int] = []
    with open(path, 'rb') as file, mmap.mmap(file.fileno(), 0, access=mmap.ACCESS_READ) as data:
        if data[:3] != b'FLV':
            raise FlvError(f'{path} is not an FLV file')
        metadata = b''
        codec_setup: list[bytes] = []
        nal_length_size = 4
        position = _FILE_HEADER_SIZE
        while position + _TAG_HEADER_SIZE <= size:
            tag_type = data[position] & 0x1F
            body_size = int.from_bytes(data[position + 1:position + 4], 'big')
            end = position + _TAG_HEADER_SIZE + body_size + _TAG_TRAILER_SIZE
            if end > size:
                break
            body = position + _TAG_HEADER_SIZE
            if tag_type == _VIDEO and body_size >= 2 and data[body] & 0x0F == _CODEC_AVC:
                if data[body + 1] == 0:
                    codec_setup.append(data[position:end])
                    # AVCDecoderConfigurationRecord: lengthSizeMinusOne
                    nal_length_size = (data[body + 9] & 0x03) + 1
                elif (data[body] >> 4 == 1 and data[body + 1] == 1
                      and _has_idr(data, body + 5, body + body_size, nal_length_size)):
                    # 24-bit timestamp, then its most significant byte
                    times.append(data[position + 7] << 24
                                 | int.from_bytes(data[position + 4:position + 7], 'big'))
                    offsets.append(position)
            elif tag_type == _AUDIO and body_size >= 2 and data[body] >> 4 == _CODEC_AAC:
                if data[body + 1] == 0:
                    codec_setup.append(data[position:end])
            elif tag_type == _SCRIPT and not metadata:
                metadata = data[body:body + body_size]
            position = end
    return FlvIndex(metadata, b''.join(codec_setup), tuple(times), tuple(offsets), position)


def _has_idr(data: mmap.mmap, position: int, end: int, length_size: int) -> bool:
    """Whether an AVC frame is an IDR picture, i.e. decoding can start at it.

    YouTube's videos also have open-GOP keyframes; starting at one of those leaves
    the picture frozen until the next IDR.
    """

    while position + length_size < end:
        length = int.from_bytes(data[position:position + length_size], 'big')
        if data[position + length_size] & 0x1F == 5:
            return True
        position += length_size + length
    return False


def _slice_metadata(body: bytes, start_ms: int) -> bytes:
    """The onMetaData tag of a slice that starts ``start_ms`` into the video."""

    # AMF0: the string "onMetaData", then an ECMA array (type 8, 32-bit count).
    head = b'\x02\x00\x0aonMetaData\x08'
    if not body.startswith(head):
        body = head + b'\0\0\0\0' + b'\0\0\x09'
    count = int.from_bytes(body[len(head):len(head) + 4], 'big')
    extra = (b'\x00\x12requiresTimeOffset\x01\x01'
             + b'\x00\x09starttime\x00' + struct.pack('>d', start_ms / 1000))
    body = head + (count + 2).to_bytes(4, 'big') + extra + body[len(head) + 4:]
    tag = bytes([_SCRIPT]) + len(body).to_bytes(3, 'big') + bytes(7) + body
    return tag + len(tag).to_bytes(4, 'big')


def open_at(flv: Path, begin_ms: int) -> tuple[int, Iterator[bytes]]:
    """``(content length, chunks)`` of the stream from the keyframe at ``begin_ms``."""

    index = read_index(flv)
    if not index.keyframe_offsets:
        raise FlvError(f'{flv} has no keyframes')
    keyframe = max(0, bisect_right(index.keyframe_times, begin_ms) - 1)
    offset = index.keyframe_offsets[keyframe]
    start_ms = index.keyframe_times[keyframe]
    preamble = _FILE_HEADER + _slice_metadata(index.metadata, start_ms) + index.codec_setup

    def chunks() -> Iterator[bytes]:
        pending = bytearray(preamble)
        with open(flv, 'rb') as file:
            file.seek(offset)
            remaining = index.end - offset
            while remaining > 0:
                header = bytearray(file.read(_TAG_HEADER_SIZE))
                rest = int.from_bytes(header[1:4], 'big') + _TAG_TRAILER_SIZE
                # Audio interleaved after the keyframe can be a few ms older than it.
                time = max(0, (header[7] << 24 | int.from_bytes(header[4:7], 'big')) - start_ms)
                header[4:7] = (time & 0xFFFFFF).to_bytes(3, 'big')
                header[7] = time >> 24
                pending += header
                pending += file.read(rest)
                remaining -= _TAG_HEADER_SIZE + rest
                if len(pending) >= _CHUNK:
                    yield bytes(pending)
                    pending.clear()
        yield bytes(pending)

    return len(preamble) + index.end - offset, chunks()
