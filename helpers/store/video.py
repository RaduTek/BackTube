"""Centralized, cross-source video-metadata store backed by MongoDB.

Every source that parses video information (InnerTube search / related / channel /
playlist, the watch page, yt-dlp, and Return-YouTube-Dislikes) *contributes* the
non-empty fields it knows via an atomic upsert. A video first seen in search is
progressively enriched when it is later opened on the watch page, and concurrent
gunicorn workers/threads can never corrupt or lose updates the way the old shared
JSON files could.

Only display/metadata fields live here. Stream formats and the raw yt-dlp info dict
stay in the ``media`` file cache -- they are player-specific and large.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Iterable, Mapping

from pydantic import BaseModel, ConfigDict
from pymongo import UpdateOne

from config import config
from logger import logger

from . import base as store_base
from .db import get_videos_collection

# Long storage horizon for the TTL index -- NOT the per-read freshness window.
_RETENTION = store_base.RETENTION


class VideoRecord(BaseModel):
    """Canonical, validated superset of per-video metadata."""

    model_config = ConfigDict(extra='ignore')

    video_id: str

    title: str | None = None
    description: str | None = None
    description_snippet: str | None = None  # shortened, from lists of videos
    url: str | None = None
    thumbnail_url: str | None = None

    channel_id: str | None = None
    channel_name: str | None = None
    channel_url: str | None = None
    channel_handle: str | None = None
    channel_thumbnail_url: str | None = None
    channel_is_verified: bool | None = None
    channel_is_creator: bool | None = None
    subscriber_count: str | None = None
    collaborators: list[dict[str, Any]] | None = None

    view_count: int | None = None
    view_count_text: str | None = None
    like_count: str | None = None
    dislike_count: str | None = None

    published_at: datetime | None = None
    published_date: str | None = None
    duration: str | None = None
    length_text: str | None = None

    category: str | None = None
    category_name: str | None = None
    tags: list[str] | None = None
    featured_music: list[dict[str, Any]] | None = None
    featured_socials: list[dict[str, Any]] | None = None
    rydratings: dict[str, Any] | None = None

    comments_enabled: bool | None = None
    comments_count_text: str | None = None

    # From the player's playabilityStatus on the last full watch fetch
    # ("OK" when watchable); private / age-restricted / removed keep YouTube's
    # status and reason so cached reads show the same error page.
    playability_status: str | None = None
    playability_reason: str | None = None

    # Bookkeeping
    sources: dict[str, datetime] | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None


_now = store_base.now
_prune = store_base.prune


# --- Adapters: source transport shape (a plain dict) -> canonical partial ---
# Each returns only the fields it meaningfully carries; empties are pruned by merge.

def from_feed_item(item: Mapping[str, Any]) -> dict[str, Any]:
    """Map a ``FeedItem`` (search / related / channel video list entry)."""

    return {
        'title': item.get('title'),
        'description_snippet': item.get('description'),  # must not replace the full one
        'url': item.get('url'),
        'thumbnail_url': item.get('thumbnail_url'),
        'channel_id': item.get('channel_id'),
        'channel_name': item.get('channel_name'),
        'channel_url': item.get('channel_url'),
        'channel_handle': item.get('channel_handle'),
        'view_count': item.get('view_count'),
        'view_count_text': item.get('viewcount_text'),
        'like_count': item.get('like_count'),
        'published_at': item.get('published_at'),
        'published_date': item.get('published_text') or item.get('published_date_text'),
        'length_text': item.get('length_text') or item.get('duration_text'),
        'category': item.get('category'),
        'category_name': item.get('category_name'),
        'rydratings': item.get('rydratings'),
    }


def from_watch_video(video: Mapping[str, Any]) -> dict[str, Any]:
    """Map a ``WatchPageVideo`` -- the richest per-video record."""

    return {
        'title': video.get('title'),
        'description': video.get('description'),
        'url': video.get('url'),
        'channel_id': video.get('channel_id'),
        'channel_name': video.get('channel_name'),
        'channel_url': video.get('channel_url'),
        'channel_handle': video.get('channel_handle'),
        'channel_thumbnail_url': video.get('channel_thumbnail_url'),
        'channel_is_verified': video.get('channel_is_verified'),
        'channel_is_creator': video.get('channel_is_creator'),
        'subscriber_count': video.get('subscriber_count'),
        'collaborators': video.get('collaborators'),
        'view_count_text': video.get('view_count'),
        'like_count': video.get('like_count'),
        'dislike_count': video.get('dislike_count'),
        'published_date': video.get('published_date'),
        'duration': video.get('duration'),
        'category_name': video.get('category_name'),
        'tags': video.get('tags'),
        'featured_music': video.get('featured_music'),
        'featured_socials': video.get('featured_socials'),
        'comments_enabled': video.get('comments_enabled'),
        'comments_count_text': video.get('comments_count_text'),
    }


def to_watch_video(rec: 'VideoRecord') -> dict[str, Any]:
    """Rebuild a ``WatchPageVideo`` dict from a stored record (watch-page read)."""

    return {
        'video_id': rec.video_id,
        'url': rec.url or f'/watch?v={rec.video_id}',
        'title': rec.title or '',
        'description': rec.description or '',
        'channel_name': rec.channel_name or '',
        'channel_id': rec.channel_id or '',
        'channel_handle': rec.channel_handle or '',
        'channel_url': rec.channel_url or '',
        'channel_thumbnail_url': rec.channel_thumbnail_url or '',
        'channel_is_verified': bool(rec.channel_is_verified),
        'channel_is_creator': bool(rec.channel_is_creator),
        'subscriber_count': rec.subscriber_count or '',
        'collaborators': rec.collaborators or [],
        'view_count': rec.view_count_text or '',
        'like_count': rec.like_count or '',
        'dislike_count': rec.dislike_count or '',
        'published_date': rec.published_date or '',
        'duration': rec.duration or '',
        'comments_enabled': bool(rec.comments_enabled) if rec.comments_enabled is not None else True,
        'comments_count_text': rec.comments_count_text or '',
        'featured_music': rec.featured_music or [],
        'featured_socials': rec.featured_socials or [],
        'category_name': rec.category_name or '',
        'tags': rec.tags or [],
    }


def from_playlist_video(video: Mapping[str, Any]) -> dict[str, Any]:
    """Map a ``PlaylistVideo`` entry."""

    return {
        'title': video.get('title'),
        'url': video.get('url'),
        'thumbnail_url': video.get('thumbnail_url'),
        'length_text': video.get('length_text'),
        'view_count_text': video.get('viewcount_text'),
        'channel_name': video.get('channel_name'),
        'channel_id': video.get('channel_id'),
        'channel_url': video.get('channel_url'),
        'channel_handle': video.get('channel_handle'),
    }


def from_ryd(ratings: Mapping[str, Any]) -> dict[str, Any]:
    """Map Return-YouTube-Dislikes ratings."""

    return {'rydratings': dict(ratings)} if ratings else {}


def _build_update(partial: Mapping[str, Any], source: str, now: datetime) -> dict[str, Any]:
    return store_base.build_update(partial, source, now)


def merge(video_id: str, partial: Mapping[str, Any], source: str) -> None:
    """Atomically upsert the non-empty ``partial`` fields for ``video_id``.

    Best-effort: a datastore hiccup is logged and swallowed so it never breaks a
    page render.
    """

    if not video_id:
        return
    try:
        now = _now()
        get_videos_collection().update_one(
            {'_id': video_id},
            _build_update(partial, source, now),
            upsert=True,
        )
    except Exception:
        logger.exception('video_store.merge failed for %s (source=%s)', video_id, source)


def merge_many(items: Iterable[Mapping[str, Any]], source: str, adapter=from_feed_item) -> None:
    """Atomically upsert a batch of video items in one round trip.

    ``items`` are source transport dicts; each must carry an ``id`` or ``video_id``.
    """

    now = _now()
    operations: list[UpdateOne] = []
    for item in items:
        if not item or item.get('type', 'video') != 'video':
            continue
        video_id = item.get('video_id') or item.get('id')
        if not video_id:
            continue
        operations.append(
            UpdateOne(
                {'_id': video_id},
                _build_update(adapter(item), source, now),
                upsert=True,
            )
        )

    if not operations:
        return

    try:
        get_videos_collection().bulk_write(operations, ordered=False)
    except Exception:
        logger.exception('video_store.merge_many failed (source=%s, n=%d)', source, len(operations))


def _to_record(doc: Mapping[str, Any]) -> VideoRecord:
    data = dict(doc)
    data['video_id'] = data.pop('_id', data.get('video_id'))
    return VideoRecord.model_validate(data)


def get(video_id: str) -> VideoRecord | None:
    """Return the merged record for ``video_id``, or ``None``."""

    if not video_id:
        return None
    try:
        doc = get_videos_collection().find_one({'_id': video_id})
    except Exception:
        logger.exception('video_store.get failed for %s', video_id)
        return None
    return _to_record(doc) if doc else None


def get_many(video_ids: Iterable[str]) -> dict[str, VideoRecord]:
    """Return merged records for the given ids, keyed by ``video_id`` (misses omitted)."""

    ids = [vid for vid in dict.fromkeys(video_ids) if vid]
    if not ids:
        return {}
    try:
        cursor = get_videos_collection().find({'_id': {'$in': ids}})
        return {doc['_id']: _to_record(doc) for doc in cursor}
    except Exception:
        logger.exception('video_store.get_many failed (n=%d)', len(ids))
        return {}


def is_fresh(record: VideoRecord | None) -> bool:
    """Whether ``record`` was updated within the configured freshness window."""

    if record is None:
        return False
    return store_base.is_fresh(record.updated_at, config.store_ttl_minutes)
