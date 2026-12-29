"""Media (player) metadata store backed by MongoDB.

One document per video (``_id = video_id``):

    {
      formats: [{format_id, format_note, language_preference, language}, ...],
      saved:   {quality: {file, type, quality, itags, saved_at}, ...},
      sources: {format_id: {url, headers, version, available_at, expires_at}, ...},
      lookup_until: time,  # while a worker looks the video up with yt-dlp
      keep:    true,  # optional: exempt the saved files from retention cleanup
    }

``formats`` is the enriched per-format metadata needed to resolve itag -> original
audio variant (``_resolve_format_id``); it replaces the old bare id-string list so
the giant raw yt-dlp ``extract_info`` dict no longer has to be persisted. ``sources``
are the URLs on YouTube's servers (``helpers/sources.py``), good for a few hours. ``saved``
tracks downloaded files, which themselves stay on the filesystem: MP4s by quality, and
audio streams as ``track_<itag>``, which every video quality with that audio shares. No TTL
index: saved files expire through ``helpers/cleanup.py`` instead, which unsets
their entries and keeps the doc (formats, view counts).
"""

from __future__ import annotations

from datetime import timedelta
from typing import Any, Iterator

from pymongo.errors import DuplicateKeyError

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


def set_formats(video_id: str, formats: list[dict[str, Any]], sources: dict[str, Any]) -> None:
    """Store what a lookup found: the enriched format-metadata list and the stream URLs."""

    if not video_id:
        return
    try:
        get_collection(MEDIA_COLLECTION).update_one(
            {'_id': video_id},
            {
                '$set': {'formats': formats, 'sources': sources, 'updated_at': store_base.now()},
                '$setOnInsert': {'created_at': store_base.now()},
            },
            upsert=True,
        )
    except Exception:
        logger.exception('media_store.set_formats failed for %s', video_id)


def claim_lookup(video_id: str, seconds: float) -> bool:
    """Whether this caller should look the video up now, and nobody else for ``seconds``."""

    now = store_base.now()
    try:
        result = get_collection(MEDIA_COLLECTION).update_one(
            {'_id': video_id, '$or': [{'lookup_until': None}, {'lookup_until': {'$lte': now}}]},
            {
                '$set': {'lookup_until': now + timedelta(seconds=seconds)},
                '$setOnInsert': {'created_at': now},
            },
            upsert=True,
        )
        return result.matched_count > 0 or result.upserted_id is not None
    except DuplicateKeyError:
        return False  # the video is there, but claimed
    except Exception:
        logger.exception('media_store.claim_lookup failed for %s', video_id)
        return True


def release_lookup(video_id: str) -> None:
    try:
        get_collection(MEDIA_COLLECTION).update_one({'_id': video_id}, {'$unset': {'lookup_until': ''}})
    except Exception:
        logger.exception('media_store.release_lookup failed for %s', video_id)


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
