"""What each visitor watched lately, for their recommendations.

One small doc per visitor and video (``_id = "<visitor>:<video_id>"``, ``{visitor,
video_id, watched_at}``), so watching a video again only makes it recent. They expire
with the lists of related videos that the recommendations are made from. Best-effort,
like the view counts: a datastore failure never breaks playback or a page.
"""

from __future__ import annotations

from datetime import datetime

from pymongo import DESCENDING

from logger import logger

from . import base as store_base
from .db import VISITOR_HISTORY_COLLECTION, get_collection


def record(visitor: str, video_id: str, now: datetime | None = None) -> None:
    if not visitor or not video_id:
        return
    now = now or store_base.now()
    try:
        get_collection(VISITOR_HISTORY_COLLECTION).update_one(
            {'_id': f'{visitor}:{video_id}'},
            {'$set': {
                'visitor': visitor,
                'video_id': video_id,
                'watched_at': now,
                'expires_at': now + store_base.RETENTION,
            }},
            upsert=True,
        )
    except Exception:
        logger.exception('history.record failed for %s', video_id)


def watched(visitor: str) -> list[str]:
    """The IDs of the videos this visitor watched, the latest first."""

    if not visitor:
        return []
    try:
        cursor = (
            get_collection(VISITOR_HISTORY_COLLECTION)
            .find({'visitor': visitor}, {'video_id': 1})
            .sort('watched_at', DESCENDING)
        )
        return [doc['video_id'] for doc in cursor]
    except Exception:
        logger.exception('history.watched failed')
        return []


def clear(visitor: str) -> bool:
    """Forget everything this visitor watched. Returns whether that worked."""

    if not visitor:
        return True
    try:
        get_collection(VISITOR_HISTORY_COLLECTION).delete_many({'visitor': visitor})
        return True
    except Exception:
        logger.exception('history.clear failed')
        return False
