"""Centralized channel-metadata store backed by MongoDB.

Mirrors ``video_store``: a ``channels`` collection keyed by ``channel_id`` that any
source (the channel page, or a ``type='channel'`` entry seen inside a search/related
feed) progressively upserts into. A tiny ``channel_handles`` collection maps a
normalized @handle to its channel id, replacing the old single-blob handle map and
its read-modify-write race.
"""

from __future__ import annotations

from typing import Any, Iterable, Mapping

from pydantic import BaseModel, ConfigDict
from pymongo import UpdateOne

from config import config
from logger import logger

from . import base as store_base
from .db import (
    get_collection,
    CHANNELS_COLLECTION,
    CHANNEL_HANDLES_COLLECTION,
    CHANNEL_PAGES_COLLECTION,
)


class ChannelRecord(BaseModel):
    """Canonical channel metadata (superset across sources)."""

    model_config = ConfigDict(extra='ignore')

    channel_id: str

    channel_handle: str | None = None
    channel_name: str | None = None
    channel_url: str | None = None
    user_url: str | None = None
    thumbnail_url: str | None = None
    description: str | None = None
    subscriber_count: str | None = None
    video_count: str | None = None
    view_count: str | None = None
    join_date: str | None = None
    country: str | None = None
    is_verified: bool | None = None
    is_creator: bool | None = None
    featured_socials: list[dict[str, Any]] | None = None

    sources: dict[str, Any] | None = None
    created_at: Any | None = None
    updated_at: Any | None = None


# --- Adapters -------------------------------------------------------------

def from_channel_page(channel: Mapping[str, Any]) -> dict[str, Any]:
    """Map a ``ChannelPageChannel`` (the rich channel-page identity block)."""

    return {
        'channel_handle': channel.get('channel_handle'),
        'channel_name': channel.get('channel_name'),
        'channel_url': channel.get('channel_url'),
        'user_url': channel.get('user_url'),
        'thumbnail_url': channel.get('thumbnail_url'),
        'description': channel.get('description'),
        'subscriber_count': channel.get('subscriber_count'),
        'video_count': channel.get('video_count'),
        'view_count': channel.get('view_count'),
        'join_date': channel.get('join_date'),
        'country': channel.get('country'),
        'is_verified': channel.get('is_verified'),
        'is_creator': channel.get('is_creator'),
        'featured_socials': channel.get('featured_socials'),
    }


def from_channel_feed_item(item: Mapping[str, Any]) -> dict[str, Any]:
    """Map a ``type='channel'`` ``FeedItem`` (e.g. a search channel result)."""

    return {
        'channel_handle': item.get('channel_handle'),
        'channel_name': item.get('channel_name') or item.get('title'),
        'channel_url': item.get('channel_url') or item.get('url'),
        'thumbnail_url': item.get('thumbnail_url'),
        'description': item.get('description'),
        'video_count': item.get('video_count'),
    }


# --- Metadata upserts/reads ----------------------------------------------

def merge(channel_id: str, partial: Mapping[str, Any], source: str) -> None:
    if not channel_id:
        return
    try:
        get_collection(CHANNELS_COLLECTION).update_one(
            {'_id': channel_id},
            store_base.build_update(partial, source, store_base.now()),
            upsert=True,
        )
    except Exception:
        logger.exception('channel_store.merge failed for %s (source=%s)', channel_id, source)


def merge_many(items: Iterable[Mapping[str, Any]], source: str, adapter=from_channel_feed_item) -> None:
    at = store_base.now()
    operations: list[UpdateOne] = []
    for item in items:
        if not item or item.get('type') != 'channel':
            continue
        channel_id = item.get('channel_id') or item.get('id')
        if not channel_id:
            continue
        operations.append(
            UpdateOne(
                {'_id': channel_id},
                store_base.build_update(adapter(item), source, at),
                upsert=True,
            )
        )
    if not operations:
        return
    try:
        get_collection(CHANNELS_COLLECTION).bulk_write(operations, ordered=False)
    except Exception:
        logger.exception('channel_store.merge_many failed (source=%s, n=%d)', source, len(operations))


def _to_record(doc: Mapping[str, Any]) -> ChannelRecord:
    data = dict(doc)
    data['channel_id'] = data.pop('_id', data.get('channel_id'))
    return ChannelRecord.model_validate(data)


def get(channel_id: str) -> ChannelRecord | None:
    if not channel_id:
        return None
    try:
        doc = get_collection(CHANNELS_COLLECTION).find_one({'_id': channel_id})
    except Exception:
        logger.exception('channel_store.get failed for %s', channel_id)
        return None
    return _to_record(doc) if doc else None


def get_many(channel_ids: Iterable[str]) -> dict[str, ChannelRecord]:
    ids = [cid for cid in dict.fromkeys(channel_ids) if cid]
    if not ids:
        return {}
    try:
        cursor = get_collection(CHANNELS_COLLECTION).find({'_id': {'$in': ids}})
        return {doc['_id']: _to_record(doc) for doc in cursor}
    except Exception:
        logger.exception('channel_store.get_many failed (n=%d)', len(ids))
        return {}


def is_fresh(record: ChannelRecord | None) -> bool:
    if record is None:
        return False
    return store_base.is_fresh(record.updated_at, config.store_ttl_minutes)


# --- Handle -> channel_id lookup -----------------------------------------

def get_handle(normalized_handle: str) -> str | None:
    """Return the channel id a normalized handle maps to, or ``None``."""

    if not normalized_handle:
        return None
    try:
        doc = get_collection(CHANNEL_HANDLES_COLLECTION).find_one({'_id': normalized_handle})
    except Exception:
        logger.exception('channel_store.get_handle failed for %s', normalized_handle)
        return None
    return doc.get('channel_id') if doc else None


def set_handle(normalized_handle: str, channel_id: str) -> None:
    """Upsert a single handle -> channel_id mapping (independent of other handles)."""

    if not normalized_handle or not channel_id:
        return
    try:
        get_collection(CHANNEL_HANDLES_COLLECTION).update_one(
            {'_id': normalized_handle},
            {'$set': {'channel_id': channel_id, 'updated_at': store_base.now()}},
            upsert=True,
        )
    except Exception:
        logger.exception('channel_store.set_handle failed for %s', normalized_handle)


# --- Channel featured-page composite cache -------------------------------
# The channel "featured" page is a snapshot of several shelves (a feed-of-feeds
# that doesn't map onto the per-entry feed model), so it is cached whole here,
# keyed by channel_id, with its own freshness window.

def get_page(channel_id: str, ttl_minutes: int) -> dict | None:
    """Return a fresh cached channel-page composite, or ``None``."""

    if not channel_id:
        return None
    try:
        doc = get_collection(CHANNEL_PAGES_COLLECTION).find_one({'_id': channel_id})
    except Exception:
        logger.exception('channel_store.get_page failed for %s', channel_id)
        return None
    if doc and store_base.is_fresh(doc.get('updated_at'), ttl_minutes):
        return doc.get('data')
    return None


def set_page(channel_id: str, data: dict) -> None:
    """Cache a channel-page composite."""

    if not channel_id:
        return
    now = store_base.now()
    try:
        get_collection(CHANNEL_PAGES_COLLECTION).update_one(
            {'_id': channel_id},
            {'$set': {'data': data, 'updated_at': now, 'expires_at': now + store_base.RETENTION}},
            upsert=True,
        )
    except Exception:
        logger.exception('channel_store.set_page failed for %s', channel_id)
