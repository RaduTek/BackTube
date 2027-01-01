"""MongoDB connection management.

A single module-level client is created per process with ``connect=False`` so no
socket is opened at import time. gunicorn's entrypoint does not use ``--preload``,
so each worker imports this module fresh after forking and gets its own client,
which is the fork-safe pattern recommended by pymongo.
"""

from __future__ import annotations

from threading import Lock

from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

from config import config
from logger import logger

# Collection names
VIDEOS_COLLECTION = 'videos'
CHANNELS_COLLECTION = 'channels'
CHANNEL_HANDLES_COLLECTION = 'channel_handles'
CHANNEL_PAGES_COLLECTION = 'channel_pages'
MEDIA_COLLECTION = 'media'
FEEDS_COLLECTION = 'feeds'
FEED_ENTRIES_COLLECTION = 'feed_entries'
MUSIC_PAGES_COLLECTION = 'music_pages'
FRONTPAGE_COLLECTION = 'frontpage_snapshots'
VIDEO_VIEWS_COLLECTION = 'video_views'
VIEW_DEDUPE_COLLECTION = 'view_dedupe'
VISITOR_HISTORY_COLLECTION = 'visitor_history'
LAYOUT_STATS_COLLECTION = 'layout_stats'
MAINTENANCE_COLLECTION = 'maintenance'
SETTINGS_COLLECTION = 'settings'
USERS_COLLECTION = 'users'
SESSIONS_COLLECTION = 'sessions'
INVITES_COLLECTION = 'invites'
LOGIN_ATTEMPTS_COLLECTION = 'login_attempts'
RATINGS_COLLECTION = 'user_ratings'
SUBSCRIPTIONS_COLLECTION = 'user_subscriptions'
USER_PLAYLISTS_COLLECTION = 'user_playlists'
USER_PLAYLIST_VIDEOS_COLLECTION = 'user_playlist_videos'
LOCAL_COMMENTS_COLLECTION = 'local_comments'

# Index specifications applied once per collection on first access. Each entry is
# (args, kwargs) passed straight to ``Collection.create_index``. A TTL index on
# ``expires_at`` (expireAfterSeconds=0) garbage-collects abandoned docs once the
# per-document ``expires_at`` timestamp passes; it is a storage cap, not the
# per-read freshness check.
_TTL_INDEX = (('expires_at',), {'expireAfterSeconds': 0})

_INDEX_SPECS: dict[str, list[tuple[tuple, dict]]] = {
    VIDEOS_COLLECTION: [_TTL_INDEX],
    CHANNELS_COLLECTION: [_TTL_INDEX],
    CHANNEL_PAGES_COLLECTION: [_TTL_INDEX],
    MEDIA_COLLECTION: [],  # durable: saved downloads never auto-expire
    CHANNEL_HANDLES_COLLECTION: [],  # durable lookup
    FEEDS_COLLECTION: [_TTL_INDEX],
    MUSIC_PAGES_COLLECTION: [_TTL_INDEX],
    FRONTPAGE_COLLECTION: [],  # durable: the historical front page archive only grows
    # durable: one small doc per video per UTC day (``<video_id>:<YYYY-MM-DD>``)
    VIDEO_VIEWS_COLLECTION: [
        (([('day', ASCENDING), ('count', DESCENDING)],), {}),
        (('video_id',), {}),
    ],
    # short-lived per-client markers that suppress repeat views; the TTL only
    # cleans up, the window itself is enforced on read (helpers/store/views.py)
    VIEW_DEDUPE_COLLECTION: [_TTL_INDEX],
    VISITOR_HISTORY_COLLECTION: [
        (([('visitor', ASCENDING), ('watched_at', DESCENDING)],), {}),
        _TTL_INDEX,
    ],
    LAYOUT_STATS_COLLECTION: [],  # durable: one small doc per layout per UTC day
    MAINTENANCE_COLLECTION: [],  # one small doc per background job (lease + last report)
    SETTINGS_COLLECTION: [],  # durable: one doc per setting changed on the admin dashboard
    # durable: one doc per account, by lowercase username. A channel belongs to one account.
    USERS_COLLECTION: [
        (('channel.id',), {'unique': True, 'partialFilterExpression': {'channel.id': {'$exists': True}}}),
    ],
    INVITES_COLLECTION: [],  # durable: used codes show who invited whom
    SESSIONS_COLLECTION: [(('user_id',), {}), _TTL_INDEX],
    LOGIN_ATTEMPTS_COLLECTION: [_TTL_INDEX],
    # What users did on this server. All durable, and never mixed with YouTube's data.
    RATINGS_COLLECTION: [(([('user', ASCENDING), ('rated_at', DESCENDING)],), {})],
    SUBSCRIPTIONS_COLLECTION: [(([('user', ASCENDING), ('subscribed_at', DESCENDING)],), {})],
    USER_PLAYLISTS_COLLECTION: [(([('user', ASCENDING), ('created_at', ASCENDING)],), {})],
    USER_PLAYLIST_VIDEOS_COLLECTION: [(([('playlist', ASCENDING), ('added_at', ASCENDING)],), {})],
    LOCAL_COMMENTS_COLLECTION: [(([('video_id', ASCENDING), ('posted_at', DESCENDING)],), {})],
    FEED_ENTRIES_COLLECTION: [
        (([('feed_id', ASCENDING), ('position', ASCENDING)],), {'unique': True}),
        _TTL_INDEX,
    ],
}

_client: MongoClient | None = None
_lock = Lock()
_indexed: set[str] = set()


def get_client() -> MongoClient:
    """Return the process-wide Mongo client, creating it lazily."""

    global _client
    if _client is None:
        with _lock:
            if _client is None:
                _client = MongoClient(
                    config.mongo_uri,
                    connect=False,
                    serverSelectionTimeoutMS=3000,
                    appname='backtube',
                )
    return _client


def get_db() -> Database:
    """Return the configured application database."""

    return get_client()[config.mongo_db]


def get_collection(name: str) -> Collection:
    """Return a collection, ensuring its indexes have been created once."""

    collection = get_db()[name]

    if name not in _indexed:
        with _lock:
            if name not in _indexed:
                try:
                    for args, kwargs in _INDEX_SPECS.get(name, []):
                        collection.create_index(*args, **kwargs)
                except Exception:  # pragma: no cover - index setup is best-effort
                    logger.exception('Failed to ensure indexes on %s collection', name)
                # Mark done even on failure so a persistently unreachable Mongo
                # doesn't retry index creation on every request.
                _indexed.add(name)

    return collection


def get_videos_collection() -> Collection:
    """Return the ``videos`` collection (compat shim for existing callers)."""

    return get_collection(VIDEOS_COLLECTION)
