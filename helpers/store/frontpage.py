"""Durable archive of historical front pages: Wayback Machine snapshots, one per
hourly slot, and the videos found by searching, one document per day and one per
category of a year.

Documents live in ``frontpage_snapshots`` with no TTL: an ``ok`` snapshot is
final (archived pages never change), so the archive only grows. ``miss`` and
``error`` slots carry a ``retry_after`` backoff so a slot without usable
captures doesn't hit archive.org on every request, and a ``pending`` claim
with a lease lets exactly one worker fetch a slot at a time.

Document shape::

    _id            "2012-12-21T09", "2012-12-21:search" for a day's videos, or
                   "2012:comedy" for a category's
    status         ok | miss | error | pending
    target         datetime (the slot time in the template year, UTC)
    capture_ts     "20121221091717" (ok only, empty for searches)
    feed_videos    [FeedItem-shaped dicts]
    spotlight      {title, description, items} | None
    featured       [FeedItem-shaped dicts]
    attempts       int
    lease_until    datetime (pending only)
    retry_after    datetime (miss / error only)
    error          str (error only)
    created_at, updated_at
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from pymongo.errors import DuplicateKeyError

from logger import logger
from . import base as store_base
from .db import FRONTPAGE_COLLECTION, get_collection

LEASE = timedelta(minutes=2)
MISS_BACKOFF = timedelta(days=7)
ERROR_BACKOFF_BASE = timedelta(minutes=5)
ERROR_BACKOFF_MAX = timedelta(hours=6)


def _collection():
    return get_collection(FRONTPAGE_COLLECTION)


def get(slot_id: str) -> dict | None:
    try:
        return _collection().find_one({'_id': slot_id})
    except Exception:
        logger.exception('frontpage_store.get failed for %s', slot_id)
        return None


def try_claim(slot_id: str, target: datetime, doc: dict | None) -> bool:
    """Atomically mark ``slot_id`` as being fetched by this worker.

    Succeeds for a new slot, an expired ``pending`` lease, or a ``miss`` /
    ``error`` whose backoff has passed. Never re-claims an ``ok`` slot.
    """

    now = store_base.now()
    try:
        if doc is None:
            _collection().insert_one({
                '_id': slot_id,
                'status': 'pending',
                'target': target,
                'attempts': 1,
                'lease_until': now + LEASE,
                'created_at': now,
                'updated_at': now,
            })
            return True

        result = _collection().update_one(
            {
                '_id': slot_id,
                '$or': [
                    {'status': {'$in': ['miss', 'error']}, 'retry_after': {'$lte': now}},
                    {'status': 'pending', 'lease_until': {'$lte': now}},
                ],
            },
            {
                '$set': {'status': 'pending', 'lease_until': now + LEASE, 'updated_at': now},
                '$inc': {'attempts': 1},
            },
        )
        return result.modified_count == 1
    except DuplicateKeyError:
        return False
    except Exception:
        logger.exception('frontpage_store.try_claim failed for %s', slot_id)
        return False


def can_retry(doc: dict | None) -> bool:
    """Whether a fetch could be claimed for this slot right now (cheap pre-check)."""

    if doc is None:
        return True
    status = doc.get('status')
    now = store_base.now()
    if status in ('miss', 'error'):
        return _aware(doc.get('retry_after')) <= now
    if status == 'pending':
        return _aware(doc.get('lease_until')) <= now
    return False


def save_ok(slot_id: str, capture_ts: str, data: dict[str, Any]) -> None:
    now = store_base.now()
    _set(slot_id, {
        'status': 'ok',
        'capture_ts': capture_ts,
        'feed_videos': data.get('feed_videos') or [],
        'spotlight': data.get('spotlight'),
        'featured': data.get('featured') or [],
        'updated_at': now,
    }, unset=('lease_until', 'retry_after', 'error'))


def save_miss(slot_id: str, reason: str = '') -> None:
    now = store_base.now()
    _set(slot_id, {
        'status': 'miss',
        'retry_after': now + MISS_BACKOFF,
        'error': reason,
        'updated_at': now,
    }, unset=('lease_until',))


def save_error(slot_id: str, attempts: int, error: str) -> None:
    now = store_base.now()
    backoff = min(ERROR_BACKOFF_BASE * (2 ** max(attempts - 1, 0)), ERROR_BACKOFF_MAX)
    _set(slot_id, {
        'status': 'error',
        'retry_after': now + backoff,
        'error': error[:500],
        'updated_at': now,
    }, unset=('lease_until',))


def _set(slot_id: str, fields: dict[str, Any], unset: tuple[str, ...] = ()) -> None:
    update: dict[str, Any] = {'$set': fields}
    if unset:
        update['$unset'] = {key: '' for key in unset}
    try:
        _collection().update_one({'_id': slot_id}, update)
    except Exception:
        logger.exception('frontpage_store update failed for %s', slot_id)


def _aware(value: datetime | None) -> datetime:
    if value is None:
        return datetime.min.replace(tzinfo=store_base.now().tzinfo)
    if value.tzinfo is None:
        return value.replace(tzinfo=store_base.now().tzinfo)
    return value
