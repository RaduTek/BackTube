"""What each visitor watched lately, for their recommendations and users' history.

One small doc per visitor and video (``_id = "<visitor>:<video_id>"``, ``{visitor,
video_id, watched_at}``), so watching a video again only makes it recent. They expire
with the lists of related videos that the recommendations are made from, except those of
signed-in users (``user:<name>``), who have a history page. Best-effort,
like the view counts: a datastore failure never breaks playback or a page.
"""

from __future__ import annotations

from datetime import datetime

from pymongo import DESCENDING

from logger import logger

from . import base as store_base
from . import library as library_store
from .db import VISITOR_HISTORY_COLLECTION, get_collection


def user_viewer(user_id: str) -> str:
    """How a user's history is stored. The colon can't be in a visitor's ID."""

    return f'user:{user_id}'


def record(visitor: str, video_id: str, now: datetime | None = None) -> None:
    if not visitor or not video_id:
        return
    now = now or store_base.now()
    fields = {'visitor': visitor, 'video_id': video_id, 'watched_at': now}
    try:
        if visitor.startswith('user:'):
            fields['video'] = library_store.snapshot(video_id)
        else:
            fields['expires_at'] = now + store_base.RETENTION
        get_collection(VISITOR_HISTORY_COLLECTION).update_one(
            {'_id': f'{visitor}:{video_id}'},
            {'$set': fields},
            upsert=True,
        )
    except Exception:
        logger.exception('history.record failed for %s', video_id)


def page(visitor: str, start: int, count: int) -> tuple[list[dict], int]:
    """Part of a history, the latest first, and its length."""

    collection = get_collection(VISITOR_HISTORY_COLLECTION)
    docs = collection.find({'visitor': visitor}).sort('watched_at', DESCENDING).skip(start).limit(count)
    return list(docs), collection.count_documents({'visitor': visitor})


def remove(visitor: str, video_id: str) -> None:
    get_collection(VISITOR_HISTORY_COLLECTION).delete_one({'_id': f'{visitor}:{video_id}'})


# The latest videos that ``watched`` gives. Users' histories can become long.
MAX_WATCHED = 5000


def watched(visitor: str) -> list[str]:
    """The IDs of the videos this visitor watched, the latest first."""

    if not visitor:
        return []
    try:
        cursor = (
            get_collection(VISITOR_HISTORY_COLLECTION)
            .find({'visitor': visitor}, {'video_id': 1})
            .sort('watched_at', DESCENDING)
            .limit(MAX_WATCHED)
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
