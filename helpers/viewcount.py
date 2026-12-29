"""Decide whether a ``/media/<video_id>/<file>`` request is a new view.

``/get_video`` only redirects to ``/media/...``, where the file is served with
Range support, so a play is counted there: a GET for a video (``.mp4``, or
``.flv`` for the Flash player) or audio-only (``.m4a``) file that starts at
byte 0. Later ranges (seeking, chunk loads) are not counted, and repeats from
the same client within the dedupe window (a browser's probe + real load) count
once.

With signed URLs (``helpers/video_token.py``), a page load counts once at most, however
often its player replays the video or switches quality. Another page load by the same
visitor only counts once the video's length has passed since their last counted view.
"""

from __future__ import annotations

from datetime import timedelta
from pathlib import PurePosixPath

from config import config
from . import video_token
from .parsers import parse_duration_seconds
from .store import video as video_store
from .store import views as views_store

COUNTED_EXTENSIONS = ('.mp4', '.m4a', '.flv')
# So that reloading a clip of a few seconds doesn't count every time
MIN_COOLDOWN = timedelta(minutes=1)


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


def cooldown(video_id: str) -> timedelta:
    """How long after a visitor's view another one can count: the video's length."""

    video = video_store.get(video_id)
    seconds = parse_duration_seconds(video.duration or video.length_text) if video else 0
    if not seconds:
        return timedelta(minutes=config.view_cooldown_minutes)
    return max(timedelta(seconds=seconds), MIN_COOLDOWN)


def count_signed_view(method: str, filename: str, range_header: str | None, pt: str) -> bool:
    """``count_view`` for a signed URL, by its player token."""

    video_id = should_count(method, filename, range_header)
    # The page load is claimed first, so that one that didn't count because of the
    # cooldown doesn't count later either, when its player switches quality.
    if (
        not video_id
        or not views_store.claim_view(pt, video_id, window=video_token.view_window())
        or not views_store.claim_view(video_token.viewer_of(pt), video_id, window=cooldown(video_id))
    ):
        return False
    views_store.record_view(video_id)
    return True
