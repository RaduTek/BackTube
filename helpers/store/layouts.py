"""Layout popularity: watch page loads and version switcher choices per layout.

Counted per layout per UTC day in ``layout_stats`` (``_id = "<layout>:<YYYY-MM-DD>"``,
``{layout, day, views, selections}``). No client data is stored. Best-effort, like
the video views: a datastore failure is logged and never breaks a page.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from helpers.flags import LAYOUTS
from logger import logger

from . import base as store_base
from .db import LAYOUT_STATS_COLLECTION, get_collection
from .views import since_day

_COUNTERS = ('views', 'selections')


def _record(layout: str, counter: str, now: datetime | None) -> None:
    if layout not in LAYOUTS:  # the cookie can hold anything
        return
    day = (now or store_base.now()).strftime('%Y-%m-%d')
    try:
        get_collection(LAYOUT_STATS_COLLECTION).update_one(
            {'_id': f'{layout}:{day}'},
            {'$inc': {counter: 1}, '$setOnInsert': {'layout': layout, 'day': day}},
            upsert=True,
        )
    except Exception:
        logger.exception('layouts.%s count failed for %s', counter, layout)


def record_view(layout: str, now: datetime | None = None) -> None:
    """Count one load of the watch page in ``layout``."""

    _record(layout, 'views', now)


def record_selection(layout: str, now: datetime | None = None) -> None:
    """Count one choice of ``layout`` in the version switcher."""

    _record(layout, 'selections', now)


def popularity(now: datetime | None = None) -> list[dict[str, Any]]:
    """Every layout's counts for this week and all time, most viewed first.

    ``share`` is the layout's percentage of all watch page loads.
    """

    since = since_day('week', now)
    group: dict[str, Any] = {'_id': '$layout'}
    for counter in _COUNTERS:
        group[f'{counter}_all'] = {'$sum': f'${counter}'}
        group[f'{counter}_week'] = {'$sum': {'$cond': [{'$gte': ['$day', since]}, f'${counter}', 0]}}
    try:
        docs = {doc['_id']: doc for doc in get_collection(LAYOUT_STATS_COLLECTION).aggregate([{'$group': group}])}
    except Exception:
        logger.exception('layouts.popularity failed')
        docs = {}

    rows = []
    for layout, label in LAYOUTS.items():
        doc = docs.get(layout, {})
        rows.append({
            'layout': layout,
            'label': label,
            **{key: doc.get(key, 0) for key in group if key != '_id'},
        })
    total = sum(row['views_all'] for row in rows)
    for row in rows:
        row['share'] = 100 * row['views_all'] / total if total else 0
    rows.sort(key=lambda row: (-row['views_all'], -row['selections_all']))
    return rows
