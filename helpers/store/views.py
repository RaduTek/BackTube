"""Local view counts and the cached-video listing for the ``/backtube`` dashboard.

Views are counted per video per UTC day in ``video_views``
(``_id = "<video_id>:<YYYY-MM-DD>"``, ``{video_id, day, count}``) so the top lists
for a day, week or month are a small aggregation, and the running total is kept
on the ``media`` doc (``views``, ``last_viewed_at``) so all-time sorting is cheap.

``view_dedupe`` holds one short-lived marker per client+video so the probe and
real load a browser sends for one play count once. Everything is best-effort:
a datastore failure is logged and never breaks playback or a page render.
"""

from __future__ import annotations

import re
from datetime import datetime, timedelta
from typing import Any

from pymongo.errors import DuplicateKeyError

from logger import logger

from . import base as store_base
from .db import (
    MEDIA_COLLECTION,
    VIDEO_VIEWS_COLLECTION,
    VIDEOS_COLLECTION,
    VIEW_DEDUPE_COLLECTION,
    get_collection,
)

DEDUPE_WINDOW = timedelta(seconds=30)

# period -> number of UTC days covered, ending today (None = all time)
PERIODS: dict[str, int | None] = {
    'day': 1,
    'week': 7,
    'month': 30,
    'all': None,
}

SORTS = ('recent', 'views', 'title')

# Video metadata fields carried into dashboard rows.
_META_FIELDS = ('title', 'channel_name', 'channel_id', 'thumbnail_url', 'duration', 'length_text')


def _day(at: datetime) -> str:
    return at.strftime('%Y-%m-%d')


def since_day(period: str, now: datetime | None = None) -> str | None:
    """First UTC day (inclusive) of ``period``, or ``None`` for all time."""

    days = PERIODS.get(period)
    if days is None:
        return None
    now = now or store_base.now()
    return _day(now - timedelta(days=days - 1))


def claim_view(
    client: str,
    video_id: str,
    now: datetime | None = None,
    window: timedelta | None = None,
) -> bool:
    """Whether this client's request for ``video_id`` is a new view.

    Repeats within ``window`` (default ``DEDUPE_WINDOW``) aren't.

    Atomic across workers: the upsert only matches an expired marker, so while an
    unexpired one exists the upsert collides on ``_id`` and raises
    ``DuplicateKeyError``. The TTL index is only cleanup (it lags up to a minute).
    """

    now = now or store_base.now()
    try:
        get_collection(VIEW_DEDUPE_COLLECTION).update_one(
            {'_id': f'{client}|{video_id}', 'expires_at': {'$lte': now}},
            {'$set': {'expires_at': now + (window or DEDUPE_WINDOW)}},
            upsert=True,
        )
        return True
    except DuplicateKeyError:
        return False
    except Exception:
        logger.exception('views.claim_view failed for %s', video_id)
        return True  # count rather than lose views when dedupe is unavailable


def record_view(video_id: str, now: datetime | None = None) -> None:
    """Add one view to today's bucket and the video's running total."""

    if not video_id:
        return
    now = now or store_base.now()
    day = _day(now)
    try:
        get_collection(VIDEO_VIEWS_COLLECTION).update_one(
            {'_id': f'{video_id}:{day}'},
            {'$inc': {'count': 1}, '$setOnInsert': {'video_id': video_id, 'day': day}},
            upsert=True,
        )
        get_collection(MEDIA_COLLECTION).update_one(
            {'_id': video_id},
            {'$inc': {'views': 1}, '$set': {'last_viewed_at': now}},
        )
    except Exception:
        logger.exception('views.record_view failed for %s', video_id)


def video_views(video_id: str) -> int | None:
    """All-time views of one video on this server, or ``None`` if the database fails."""

    try:
        doc = get_collection(MEDIA_COLLECTION).find_one({'_id': video_id}, {'views': 1})
    except Exception:
        logger.exception('views.video_views failed for %s', video_id)
        return None
    return int((doc or {}).get('views') or 0)


def _meta_stages() -> list[dict[str, Any]]:
    """Join each row's ``_id`` to its ``videos`` metadata as ``meta``."""

    return [
        {'$lookup': {
            'from': VIDEOS_COLLECTION,
            'localField': '_id',
            'foreignField': '_id',
            'as': 'meta',
        }},
        {'$set': {'meta': {'$arrayElemAt': ['$meta', 0]}}},
        {'$set': {'meta': {field: f'$meta.{field}' for field in _META_FIELDS}}},
    ]


def _row(doc: dict[str, Any]) -> dict[str, Any]:
    meta = {key: value for key, value in (doc.get('meta') or {}).items() if value}
    return {
        'video_id': doc['_id'],
        'has_meta': bool(meta.get('title')),
        **meta,
        **{key: value for key, value in doc.items() if key not in ('_id', 'meta')},
    }


def top_videos(period: str = 'week', limit: int = 25) -> list[dict[str, Any]]:
    """Most viewed videos in ``period`` (``day``/``week``/``month``/``all``)."""

    since = since_day(period)
    try:
        if since is None:
            pipeline = [
                {'$match': {'views': {'$gt': 0}}},
                {'$sort': {'views': -1, '_id': 1}},
                {'$limit': limit},
                {'$project': {'views': 1, 'last_viewed_at': 1}},
                *_meta_stages(),
            ]
            docs = get_collection(MEDIA_COLLECTION).aggregate(pipeline)
        else:
            pipeline = [
                {'$match': {'day': {'$gte': since}}},
                {'$group': {'_id': '$video_id', 'views': {'$sum': '$count'}}},
                {'$sort': {'views': -1, '_id': 1}},
                {'$limit': limit},
                *_meta_stages(),
            ]
            docs = get_collection(VIDEO_VIEWS_COLLECTION).aggregate(pipeline)
        return [_row(doc) for doc in docs]
    except Exception:
        logger.exception('views.top_videos failed (period=%s)', period)
        return []


def views_since(period: str) -> int:
    """Total views across all videos in ``period``."""

    since = since_day(period)
    try:
        if since is None:
            pipeline = [{'$group': {'_id': None, 'n': {'$sum': '$views'}}}]
            result = list(get_collection(MEDIA_COLLECTION).aggregate(pipeline))
        else:
            pipeline = [
                {'$match': {'day': {'$gte': since}}},
                {'$group': {'_id': None, 'n': {'$sum': '$count'}}},
            ]
            result = list(get_collection(VIDEO_VIEWS_COLLECTION).aggregate(pipeline))
        return int(result[0]['n']) if result else 0
    except Exception:
        logger.exception('views.views_since failed (period=%s)', period)
        return 0


_DOWNLOADED = {'saved': {'$type': 'object', '$ne': {}}}


def count_cached() -> int:
    try:
        return get_collection(MEDIA_COLLECTION).count_documents(_DOWNLOADED)
    except Exception:
        logger.exception('views.count_cached failed')
        return 0


def list_cached(
    query: str = '',
    sort: str = 'recent',
    page: int = 1,
    per_page: int = 30,
) -> tuple[list[dict[str, Any]], int]:
    """One page of downloaded videos, searchable by title, channel or id.

    Returns ``(rows, total)``. Rows carry ``saved`` (quality -> entry),
    ``views``, ``last_viewed_at``, ``last_saved_at`` and the joined metadata.
    """

    sort = sort if sort in SORTS else 'recent'
    page = max(1, page)
    pipeline: list[dict[str, Any]] = [
        {'$match': _DOWNLOADED},
        {'$project': {'saved': 1, 'views': 1, 'last_viewed_at': 1}},
        # newest saved_at across qualities; computed so older docs need no backfill
        {'$set': {'last_saved_at': {'$max': {'$map': {
            'input': {'$objectToArray': '$saved'},
            'as': 's',
            'in': '$$s.v.saved_at',
        }}}}},
        *_meta_stages(),
    ]

    query = query.strip()
    if query:
        pattern = {'$regex': re.escape(query), '$options': 'i'}
        pipeline.append({'$match': {'$or': [
            {'_id': query},
            {'meta.title': pattern},
            {'meta.channel_name': pattern},
        ]}})

    if sort == 'views':
        pipeline.append({'$sort': {'views': -1, 'last_saved_at': -1, '_id': 1}})
    elif sort == 'title':
        # untitled (expired metadata) rows go last
        pipeline.append({'$set': {'_has_title': {'$cond': [{'$gt': ['$meta.title', None]}, 0, 1]}}})
        pipeline.append({'$sort': {'_has_title': 1, 'meta.title': 1, '_id': 1}})
        pipeline.append({'$unset': '_has_title'})
    else:
        pipeline.append({'$sort': {'last_saved_at': -1, '_id': 1}})

    pipeline.append({'$facet': {
        'rows': [{'$skip': (page - 1) * per_page}, {'$limit': per_page}],
        'total': [{'$count': 'n'}],
    }})

    kwargs: dict[str, Any] = {}
    if sort == 'title':
        kwargs['collation'] = {'locale': 'en', 'strength': 2}
    try:
        result = next(get_collection(MEDIA_COLLECTION).aggregate(pipeline, **kwargs), None)
    except Exception:
        logger.exception('views.list_cached failed (q=%r)', query)
        return [], 0
    if not result:
        return [], 0
    total = result['total'][0]['n'] if result['total'] else 0
    return [_row(doc) for doc in result['rows']], total
