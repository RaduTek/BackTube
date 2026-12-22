"""Decide whether a ``/media/<video_id>/<file>`` request is a new view.

``/get_video`` only redirects to ``/media/...``, where the file is served with
Range support, so a play is counted there: a GET for a video (``.mp4``, or
``.flv`` for the Flash player) or audio-only (``.m4a``) file that starts at
byte 0. Later ranges (seeking, chunk loads) are not counted, and repeats from
the same client within the dedupe window (a browser's probe + real load) count
once.
"""

from __future__ import annotations

from pathlib import PurePosixPath

from .store import views as views_store

COUNTED_EXTENSIONS = ('.mp4', '.m4a', '.flv')


def starts_at_zero(range_header: str | None) -> bool:
    """Whether a request reads the file from its start (no Range, or first range at 0)."""

    if not range_header:
        return True
    unit, _, ranges = range_header.partition('=')
    if unit.strip().lower() != 'bytes':
        return False
    start = ranges.split(',')[0].split('-')[0].strip()
    return start.isdigit() and int(start) == 0


def video_id_for(filename: str) -> str | None:
    """The video id of a countable media file path (``<video_id>/<file>``), else ``None``."""

    parts = PurePosixPath(filename).parts
    if len(parts) != 2 or not parts[1].lower().endswith(COUNTED_EXTENSIONS):
        return None
    return parts[0]


def should_count(method: str, filename: str, range_header: str | None) -> str | None:
    """The video id to count for this request, or ``None``."""

    if method != 'GET' or not starts_at_zero(range_header):
        return None
    return video_id_for(filename)


def count_view(method: str, filename: str, range_header: str | None, client: str) -> bool:
    """Record a view for this request if it is one; returns whether it counted."""

    video_id = should_count(method, filename, range_header)
    if not video_id or not views_store.claim_view(client or 'unknown', video_id):
        return False
    views_store.record_view(video_id)
    return True
