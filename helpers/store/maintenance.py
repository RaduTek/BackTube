"""Leases and last-run reports for periodic background jobs.

One doc per job (``_id = job name``): ``{next_run_at, started_at, last_run_at,
last_report}``. Every gunicorn worker runs the scheduler thread; claiming the
lease is an atomic update on ``next_run_at``, so each cycle runs on one worker.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError

from logger import logger

from . import base as store_base
from .db import MAINTENANCE_COLLECTION, get_collection


def _collection():
    return get_collection(MAINTENANCE_COLLECTION)


def try_claim(job: str, interval: timedelta, now: datetime | None = None) -> bool:
    """Whether this worker should run ``job`` now; pushes ``next_run_at`` on success."""

    now = now or store_base.now()
    update = {'$set': {'next_run_at': now + interval, 'started_at': now}}
    try:
        claimed = _collection().find_one_and_update(
            # the second is for an interval that has become shorter since
            {'_id': job, '$or': [{'next_run_at': {'$lte': now}}, {'started_at': {'$lte': now - interval}}]},
            update,
            return_document=ReturnDocument.AFTER,
        )
        if claimed is not None:
            return True
        try:
            _collection().insert_one({'_id': job, **update['$set']})
            return True
        except DuplicateKeyError:
            return False  # exists and not due, or another worker just claimed it
    except Exception:
        logger.exception('maintenance_store.try_claim failed for %s', job)
        return False


def save_report(job: str, report: dict[str, Any], now: datetime | None = None) -> None:
    try:
        _collection().update_one(
            {'_id': job},
            {'$set': {'last_run_at': now or store_base.now(), 'last_report': report}},
            upsert=True,
        )
    except Exception:
        logger.exception('maintenance_store.save_report failed for %s', job)


def get(job: str) -> dict[str, Any] | None:
    try:
        return _collection().find_one({'_id': job})
    except Exception:
        logger.exception('maintenance_store.get failed for %s', job)
        return None
