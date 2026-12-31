"""Generic feed engine backed by MongoDB.

A *feed* is a GData-style collection of entries (search results, related videos,
comments, channel videos/playlists, playlist pages). Each feed is one document in
``feeds`` carrying ``type``, ``total_entries`` (upstream total), ``loaded_count``
(how many entries are stored), an optional ``continuation_token`` and any
feed-level metadata. Its entries are individual thin documents in ``feed_entries``
(``{id, type, +extras}``) ordered by ``position``.

Pagination is incremental grow + slice: ``ensure`` fetches and appends upstream
batches until enough entries are stored, then callers slice. Entries are written at
deterministic positions ``[loaded_count .. loaded_count+k)``; because the upstream
continuation chain is linear, two workers fetching the same next batch write the
same positions and simply overwrite (idempotent, no duplicates).

This module is intentionally decoupled from the InnerTube layer: callers pass a
``fetch_batch(continuation_token) -> Batch`` callback that wraps their existing
``get_*_innertube`` builder and performs any per-object metadata upserts.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable, Iterable, Mapping

from pymongo import ASCENDING, UpdateOne

from logger import logger

from . import base as store_base
from .db import get_collection, FEEDS_COLLECTION, FEED_ENTRIES_COLLECTION

_MAX_BATCHES = 50  # safety cap on upstream fetches per ensure() call


@dataclass
class Batch:
    """One upstream page of thin entries plus feed-level updates."""

    entries: list[dict]
    continuation_token: str | None = None
    total_entries: int | None = None
    meta: dict | None = None


@dataclass
class FeedResult:
    """A resolved slice of a feed: its entries plus the feed document."""

    entries: list[dict]
    doc: dict
    feed_id: str = ''

    @property
    def continuation_token(self) -> str | None:
        return self.doc.get('continuation_token')

    @property
    def total_entries(self) -> int:
        return self.doc.get('total_entries') or 0

    @property
    def loaded_count(self) -> int:
        return self.doc.get('loaded_count') or 0

    def meta(self, key: str, default: Any = None) -> Any:
        return self.doc.get('meta', {}).get(key, default)


FetchBatch = Callable[[str | None], Batch]


def get_feed_doc(feed_id: str) -> dict | None:
    try:
        return get_collection(FEEDS_COLLECTION).find_one({'_id': feed_id})
    except Exception:
        logger.exception('feed_store.get_feed_doc failed for %s', feed_id)
        return None


def get_entries(feed_id: str, start: int, count: int) -> list[dict]:
    """Return stored entries in order, sliced to ``[start, start+count)``."""

    if count <= 0:
        return []
    try:
        cursor = (
            get_collection(FEED_ENTRIES_COLLECTION)
            .find({'feed_id': feed_id})
            .sort('position', ASCENDING)
            .skip(max(0, start))
            .limit(count)
        )
        return list(cursor)
    except Exception:
        logger.exception('feed_store.get_entries failed for %s', feed_id)
        return []


def get_first_entries(feed_ids: Iterable[str], count: int) -> list[dict]:
    """Return the first ``count`` stored entries of each of several feeds, in no order."""

    try:
        return list(get_collection(FEED_ENTRIES_COLLECTION).find(
            {'feed_id': {'$in': list(feed_ids)}, 'position': {'$lt': count}},
            {'feed_id': 1, 'position': 1, 'id': 1, 'type': 1},
        ))
    except Exception:
        logger.exception('feed_store.get_first_entries failed')
        return []


def _clear_entries(feed_id: str) -> None:
    try:
        get_collection(FEED_ENTRIES_COLLECTION).delete_many({'feed_id': feed_id})
    except Exception:
        logger.exception('feed_store._clear_entries failed for %s', feed_id)


def _append_entries(feed_id: str, entries: list[dict], start: int, now) -> None:
    if not entries:
        return
    expires_at = now + store_base.RETENTION
    ops: list[UpdateOne] = []
    for offset, entry in enumerate(entries):
        position = start + offset
        doc = dict(entry)
        doc.update({
            'feed_id': feed_id,
            'position': position,
            'expires_at': expires_at,
        })
        ops.append(
            UpdateOne({'_id': f'{feed_id}#{position}'}, {'$set': doc}, upsert=True)
        )
    try:
        get_collection(FEED_ENTRIES_COLLECTION).bulk_write(ops, ordered=False)
    except Exception:
        logger.exception('feed_store._append_entries failed for %s', feed_id)


def _update_feed_doc(
    feed_id: str,
    feed_type: str,
    loaded_count: int,
    continuation_token: str | None,
    total_entries: int | None,
    meta: Mapping[str, Any] | None,
    now,
) -> None:
    fields: dict[str, Any] = {
        'type': feed_type,
        'loaded_count': loaded_count,
        'continuation_token': continuation_token,
        'updated_at': now,
        'expires_at': now + store_base.RETENTION,
    }
    if total_entries is not None:
        fields['total_entries'] = total_entries
    if meta:
        fields['meta'] = dict(meta)
    try:
        get_collection(FEEDS_COLLECTION).update_one(
            {'_id': feed_id},
            {'$set': fields, '$setOnInsert': {'created_at': now}},
            upsert=True,
        )
    except Exception:
        logger.exception('feed_store._update_feed_doc failed for %s', feed_id)


def upsert_meta(feed_id: str, feed_type: str, meta: Mapping[str, Any]) -> None:
    """Merge feed-level metadata onto a feed doc without touching its entries.

    Used to opportunistically record e.g. a playlist's title/owner/thumbnail when the
    playlist is only seen as an entry inside another feed (its entries/continuation
    are left untouched so a later full fetch still works).
    """

    if not feed_id:
        return
    pruned = store_base.prune(meta)
    if not pruned:
        return
    now = store_base.now()
    fields: dict[str, Any] = {f'meta.{k}': v for k, v in pruned.items()}
    fields['type'] = feed_type
    fields['updated_at'] = now
    fields['expires_at'] = now + store_base.RETENTION
    try:
        get_collection(FEEDS_COLLECTION).update_one(
            {'_id': feed_id},
            {'$set': fields, '$setOnInsert': {'created_at': now}},
            upsert=True,
        )
    except Exception:
        logger.exception('feed_store.upsert_meta failed for %s', feed_id)


def seed(
    feed_id: str,
    feed_type: str,
    entries: list[dict],
    continuation_token: str | None = None,
    total_entries: int | None = None,
    meta: Mapping[str, Any] | None = None,
) -> None:
    """Replace a feed with a freshly-fetched first batch.

    Used when the first page of a feed arrives as a side effect of another request
    (e.g. the related/comments lists come back inside the watch-page ``next`` call),
    so a later paged read serves page 1 from the store instead of re-fetching.
    """

    now = store_base.now()
    _clear_entries(feed_id)
    _append_entries(feed_id, entries, start=0, now=now)
    _update_feed_doc(feed_id, feed_type, len(entries), continuation_token, total_entries, meta, now)


def ensure(
    feed_id: str,
    feed_type: str,
    min_count: int,
    fetch_batch: FetchBatch,
    ttl_minutes: int | None = None,
) -> dict:
    """Make sure at least ``min_count`` entries are stored (subject to upstream).

    Refetches from scratch when the feed is missing or stale (``ttl_minutes`` set
    and ``updated_at`` older than it). ``ttl_minutes=None`` means the feed never
    goes stale and only ever grows. A stale feed's entries are only replaced once
    the refetch succeeds; if it fails they are kept, and the next call tries again.
    Returns the (updated) feed document.
    """

    doc = get_feed_doc(feed_id)
    now = store_base.now()

    stale = doc is None or (
        ttl_minutes is not None and not store_base.is_fresh(doc.get('updated_at'), ttl_minutes)
    )

    if stale:
        loaded = 0
        continuation: str | None = None
        total_entries: int | None = None
        meta: dict[str, Any] = {}
    else:
        assert doc is not None
        loaded = doc.get('loaded_count', 0) or 0
        continuation = doc.get('continuation_token')
        total_entries = doc.get('total_entries')
        meta = doc.get('meta', {}) or {}

    need_initial = loaded == 0
    batches = 0

    while need_initial or (loaded < min_count and continuation):
        if batches >= _MAX_BATCHES:
            logger.warning('feed_store.ensure hit batch cap for %s', feed_id)
            break
        need_initial = False
        batches += 1
        try:
            batch = fetch_batch(continuation)
        except Exception:
            logger.exception('feed_store.ensure fetch_batch failed for %s', feed_id)
            break

        if stale and batches == 1:
            _clear_entries(feed_id)
        _append_entries(feed_id, batch.entries, start=loaded, now=now)
        loaded += len(batch.entries)
        continuation = batch.continuation_token
        if batch.total_entries is not None:
            total_entries = batch.total_entries
        if batch.meta:
            meta = {**meta, **batch.meta}
        _update_feed_doc(feed_id, feed_type, loaded, continuation, total_entries, meta, now)

        if not continuation:
            break

    # Guarantee a feed doc exists even if nothing was fetched this call.
    if doc is None and batches == 0:
        _update_feed_doc(feed_id, feed_type, loaded, continuation, total_entries, meta, now)

    return get_feed_doc(feed_id) or {
        '_id': feed_id,
        'type': feed_type,
        'loaded_count': loaded,
        'continuation_token': continuation,
        'total_entries': total_entries or 0,
        'meta': meta,
    }


def get_page(
    feed_id: str,
    feed_type: str,
    page_number: int,
    page_size: int,
    fetch_batch: FetchBatch,
    ttl_minutes: int | None = None,
) -> FeedResult:
    """Ensure enough entries for 1-based ``page_number`` then return that slice."""

    page_number = max(1, page_number)
    start = (page_number - 1) * page_size
    doc = ensure(feed_id, feed_type, start + page_size, fetch_batch, ttl_minutes)
    entries = get_entries(feed_id, start, page_size)
    return FeedResult(entries=entries, doc=doc, feed_id=feed_id)


def get_window(
    feed_id: str,
    feed_type: str,
    start: int,
    count: int,
    fetch_batch: FetchBatch,
    ttl_minutes: int | None = None,
) -> FeedResult:
    """Ensure enough entries then return the window ``[start, start+count)``."""

    doc = ensure(feed_id, feed_type, start + count, fetch_batch, ttl_minutes)
    entries = get_entries(feed_id, start, count)
    return FeedResult(entries=entries, doc=doc, feed_id=feed_id)
