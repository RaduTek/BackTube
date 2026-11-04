"""Media (player) metadata store backed by MongoDB.

One document per video (``_id = video_id``):

    {
      formats: [{format_id, format_note, language_preference, language}, ...],
      saved:   {quality: {file, type, quality, itags, saved_at}, ...},
    }

``formats`` is the enriched per-format metadata needed to resolve itag -> original
audio variant (``_resolve_format_id``); it replaces the old bare id-string list so
the giant raw yt-dlp ``extract_info`` dict no longer has to be persisted. ``saved``
tracks downloaded ``.mp4`` files, which themselves stay on the filesystem. Durable
(no freshness TTL): a downloaded file does not expire.
"""

from __future__ import annotations

from typing import Any

from logger import logger

from . import base as store_base
from .db import get_collection, MEDIA_COLLECTION


def get(video_id: str) -> dict[str, Any] | None:
    """Return the media doc (``{formats, saved}``) for a video, or ``None``."""

    if not video_id:
        return None
    try:
        return get_collection(MEDIA_COLLECTION).find_one({'_id': video_id})
    except Exception:
        logger.exception('media_store.get failed for %s', video_id)
        return None


def get_formats(video_id: str) -> list[dict[str, Any]] | None:
    doc = get(video_id)
    if doc is None:
        return None
    return doc.get('formats')


def get_saved(video_id: str) -> dict[str, Any]:
    doc = get(video_id)
    if doc is None:
        return {}
    return doc.get('saved') or {}


def set_formats(video_id: str, formats: list[dict[str, Any]]) -> None:
    """Store the enriched format-metadata list for a video."""

    if not video_id:
        return
    try:
        get_collection(MEDIA_COLLECTION).update_one(
            {'_id': video_id},
            {
                '$set': {'formats': formats, 'updated_at': store_base.now()},
                '$setOnInsert': {'created_at': store_base.now()},
            },
            upsert=True,
        )
    except Exception:
        logger.exception('media_store.set_formats failed for %s', video_id)


def update_saved(video_id: str, quality: str, entry: dict[str, Any]) -> None:
    """Atomically set one saved-quality entry (no read-modify-write of the whole map)."""

    if not video_id or not quality:
        return
    try:
        get_collection(MEDIA_COLLECTION).update_one(
            {'_id': video_id},
            {
                '$set': {f'saved.{quality}': entry, 'updated_at': store_base.now()},
                '$setOnInsert': {'created_at': store_base.now()},
            },
            upsert=True,
        )
    except Exception:
        logger.exception('media_store.update_saved failed for %s (%s)', video_id, quality)
