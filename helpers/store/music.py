"""Composite page cache for YouTube Music entities.

Artist pages, song details and lyrics are snapshots assembled from one or two
InnerTube calls that don't map onto the per-entry feed model, so they are
cached whole here, keyed by ``{kind}:{id}``, with the shared freshness window.
Paged lists (search results, playlist/album tracks, radio) use the generic
:mod:`helpers.store.feed` engine instead.
"""

from __future__ import annotations

from logger import logger

from . import base as store_base
from .db import MUSIC_PAGES_COLLECTION, get_collection


def get_page(key: str, ttl_minutes: int) -> dict | None:
    """Return a fresh cached music page, or ``None``."""

    if not key:
        return None
    try:
        doc = get_collection(MUSIC_PAGES_COLLECTION).find_one({'_id': key})
    except Exception:
        logger.exception('music_store.get_page failed for %s', key)
        return None
    if doc and store_base.is_fresh(doc.get('updated_at'), ttl_minutes):
        return doc.get('data')
    return None


def set_page(key: str, data: dict) -> None:
    """Cache a music page snapshot."""

    if not key:
        return
    now = store_base.now()
    try:
        get_collection(MUSIC_PAGES_COLLECTION).update_one(
            {'_id': key},
            {'$set': {
                'data': data,
                'updated_at': now,
                'expires_at': now + store_base.RETENTION,
            }},
            upsert=True,
        )
    except Exception:
        logger.exception('music_store.set_page failed for %s', key)
