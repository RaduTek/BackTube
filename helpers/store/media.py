"""Media (player) metadata store backed by MongoDB.

One document per video (``_id = video_id``):

    {
      formats: [{format_id, format_note, language_preference, language}, ...],
      saved:   {quality: {file, type, quality, itags, saved_at}, ...},
      keep:    true,  # optional: exempt the saved files from retention cleanup
    }

``formats`` is the enriched per-format metadata needed to resolve itag -> original
audio variant (``_resolve_format_id``); it replaces the old bare id-string list so
the giant raw yt-dlp ``extract_info`` dict no longer has to be persisted. ``saved``
tracks downloaded ``.mp4`` files, which themselves stay on the filesystem. No TTL
index: saved files expire through ``helpers/cleanup.py`` instead, which unsets
their entries and keeps the doc (formats, view counts).
"""

from __future__ import annotations

from typing import Any, Iterator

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


def set_keep(video_id: str, keep: bool) -> None:
    """Exempt (or stop exempting) a video's saved files from retention cleanup."""

    if not video_id:
        return
    try:
        get_collection(MEDIA_COLLECTION).update_one(
            {'_id': video_id},
            {
                '$set': {'keep': bool(keep), 'updated_at': store_base.now()},
                '$setOnInsert': {'created_at': store_base.now()},
            },
            upsert=True,
        )
    except Exception:
        logger.exception('media_store.set_keep failed for %s', video_id)


def iter_saved() -> Iterator[dict[str, Any]]:
    """Every media doc with saved files: ``{_id, saved, keep, last_viewed_at}``.

    Raises on a datastore failure: cleanup must not mistake an unreachable
    database for one that registers no files.
    """

    return get_collection(MEDIA_COLLECTION).find(
        {'saved': {'$type': 'object', '$ne': {}}},
        {'saved': 1, 'keep': 1, 'last_viewed_at': 1},
    )


def unset_saved(video_id: str, quality: str, saved_at: Any) -> bool:
    """Drop one saved-quality entry, only if it is still the one that was read.

    Matching ``saved_at`` keeps a re-download that landed in the meantime.
    Returns whether the entry was removed.
    """

    result = get_collection(MEDIA_COLLECTION).update_one(
        {'_id': video_id, f'saved.{quality}.saved_at': saved_at},
        {'$unset': {f'saved.{quality}': ''}},
    )
    return result.modified_count > 0
