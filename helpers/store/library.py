"""What users keep on this server: ratings, subscriptions, playlists and comments.

Nothing here is sent to YouTube. Videos are stored with their title and channel, as the
``videos`` collection forgets those of videos that nobody opens. Like the users' store,
these functions let datastore errors through.
"""

from __future__ import annotations

import hashlib
import secrets
from typing import Any

from pymongo import ASCENDING, DESCENDING
from pymongo.errors import DuplicateKeyError

from . import base as store_base
from . import video as video_store
from .db import (
    LOCAL_COMMENTS_COLLECTION,
    RATINGS_COLLECTION,
    SUBSCRIPTIONS_COLLECTION,
    USER_PLAYLIST_VIDEOS_COLLECTION,
    USER_PLAYLISTS_COLLECTION,
    get_collection,
)

# The lists that every user has, by their ``kind``
WATCH_LATER, FAVORITES = 'watch_later', 'favorites'
BUILT_IN = {WATCH_LATER: 'Watch Later', FAVORITES: 'Favorites'}
MAX_PLAYLISTS = 200
MAX_PLAYLIST_VIDEOS = 5000


def snapshot(video_id: str) -> dict[str, str]:
    """What to show of a video once its metadata has expired."""

    record = video_store.get(video_id)
    if record is None:
        return {}
    return store_base.prune({
        'title': record.title,
        'channel_name': record.channel_name,
        'channel_id': record.channel_id,
        'length_text': record.length_text or record.duration,
    })


# --- ratings --------------------------------------------------------------------------

def rate(user_id: str, video_id: str, rating: str) -> None:
    """Save 'like' or 'dislike', or with '' remove the rating."""

    key = {'_id': f'{user_id}:{video_id}'}
    if not rating:
        get_collection(RATINGS_COLLECTION).delete_one(key)
        return
    get_collection(RATINGS_COLLECTION).update_one(key, {'$set': {
        'user': user_id, 'video_id': video_id, 'rating': rating,
        'rated_at': store_base.now(), 'video': snapshot(video_id),
    }}, upsert=True)


def rating(user_id: str, video_id: str) -> str:
    doc = get_collection(RATINGS_COLLECTION).find_one({'_id': f'{user_id}:{video_id}'})
    return doc['rating'] if doc else ''


def liked(user_id: str, start: int, count: int) -> tuple[list[dict], int]:
    query = {'user': user_id, 'rating': 'like'}
    collection = get_collection(RATINGS_COLLECTION)
    docs = collection.find(query).sort('rated_at', DESCENDING).skip(start).limit(count)
    return list(docs), collection.count_documents(query)


# --- subscriptions --------------------------------------------------------------------

def subscribe(user_id: str, channel: dict[str, str]) -> None:
    get_collection(SUBSCRIPTIONS_COLLECTION).update_one(
        {'_id': f"{user_id}:{channel['id']}"},
        {
            '$set': {'user': user_id, 'channel_id': channel['id'], 'channel': channel},
            '$setOnInsert': {'subscribed_at': store_base.now()},
        },
        upsert=True,
    )


def unsubscribe(user_id: str, channel_id: str) -> None:
    get_collection(SUBSCRIPTIONS_COLLECTION).delete_one({'_id': f'{user_id}:{channel_id}'})


def subscriptions(user_id: str) -> list[dict]:
    """The channels a user subscribed to, the latest first."""

    docs = get_collection(SUBSCRIPTIONS_COLLECTION).find({'user': user_id}).sort('subscribed_at', DESCENDING)
    return [doc['channel'] for doc in docs]


# --- playlists ------------------------------------------------------------------------

def is_playlist_id(playlist_id: str) -> bool:
    """Whether this is a playlist of a user here. YouTube has no IDs that start like that."""

    return playlist_id.startswith('BT')


def built_in(user_id: str, kind: str) -> dict:
    """The user's Watch Later or Favorites, which exist from their first use on."""

    collection = get_collection(USER_PLAYLISTS_COLLECTION)
    if playlist := collection.find_one({'user': user_id, 'kind': kind}):
        return playlist
    # An ID made from the user's, so that two requests at once don't make two lists
    digest = hashlib.sha256(f'{user_id}:{kind}'.encode()).hexdigest()[:24]
    lookup = {'_id': f'BT{digest}', 'user': user_id}
    try:
        collection.insert_one({
            **lookup, 'kind': kind, 'title': BUILT_IN[kind], 'created_at': store_base.now(),
        })
    except DuplicateKeyError:
        pass
    return collection.find_one(lookup)


def create_playlist(user_id: str, title: str) -> dict | None:
    """``None`` if the user has too many."""

    collection = get_collection(USER_PLAYLISTS_COLLECTION)
    if collection.count_documents({'user': user_id}) >= MAX_PLAYLISTS:
        return None
    playlist = {
        '_id': 'BT' + secrets.token_hex(12), 'user': user_id, 'kind': '',
        'title': title, 'created_at': store_base.now(),
    }
    collection.insert_one(playlist)
    return playlist


def playlist(user_id: str, playlist_id: str) -> dict | None:
    """A user's own playlist. Others' don't exist for them."""

    return get_collection(USER_PLAYLISTS_COLLECTION).find_one({'_id': playlist_id, 'user': user_id})


def playlists(user_id: str) -> list[dict]:
    """The playlists a user made, each with its number of videos."""

    docs = get_collection(USER_PLAYLISTS_COLLECTION).find({'user': user_id, 'kind': ''}).sort('created_at', ASCENDING)
    return [{**doc, 'count': count_videos(doc['_id'])} for doc in docs]


def rename_playlist(user_id: str, playlist_id: str, title: str) -> None:
    get_collection(USER_PLAYLISTS_COLLECTION).update_one(
        {'_id': playlist_id, 'user': user_id, 'kind': ''}, {'$set': {'title': title}},
    )


def delete_playlist(user_id: str, playlist_id: str) -> None:
    result = get_collection(USER_PLAYLISTS_COLLECTION).delete_one({'_id': playlist_id, 'user': user_id, 'kind': ''})
    if result.deleted_count:
        get_collection(USER_PLAYLIST_VIDEOS_COLLECTION).delete_many({'playlist': playlist_id})


def add_video(playlist_id: str, video_id: str) -> bool:
    """Add a video at the end, unless it is there. ``False`` if the playlist is full.

    The caller checks whose playlist it is."""

    if count_videos(playlist_id) >= MAX_PLAYLIST_VIDEOS:
        return False
    get_collection(USER_PLAYLIST_VIDEOS_COLLECTION).update_one(
        {'_id': f'{playlist_id}:{video_id}'},
        {'$setOnInsert': {
            'playlist': playlist_id, 'video_id': video_id,
            'added_at': store_base.now(), 'video': snapshot(video_id),
        }},
        upsert=True,
    )
    return True


def remove_video(playlist_id: str, video_id: str) -> None:
    get_collection(USER_PLAYLIST_VIDEOS_COLLECTION).delete_one({'_id': f'{playlist_id}:{video_id}'})


def count_videos(playlist_id: str) -> int:
    return get_collection(USER_PLAYLIST_VIDEOS_COLLECTION).count_documents({'playlist': playlist_id})


def playlist_videos(playlist_id: str, start: int, count: int) -> list[dict]:
    docs = get_collection(USER_PLAYLIST_VIDEOS_COLLECTION).find({'playlist': playlist_id})
    return list(docs.sort('added_at', ASCENDING).skip(start).limit(count))


def playlists_with(playlist_ids: list[str], video_id: str) -> set[str]:
    """Which of these playlists have a video."""

    docs = get_collection(USER_PLAYLIST_VIDEOS_COLLECTION).find(
        {'_id': {'$in': [f'{playlist_id}:{video_id}' for playlist_id in playlist_ids]}},
    )
    return {doc['playlist'] for doc in docs}


# --- comments -------------------------------------------------------------------------

def add_comment(user_id: str, video_id: str, channel: dict[str, str], text: str) -> dict[str, Any]:
    comment = {
        '_id': 'bt' + secrets.token_hex(12), 'user': user_id, 'video_id': video_id,
        'channel': channel, 'text': text, 'posted_at': store_base.now(),
    }
    get_collection(LOCAL_COMMENTS_COLLECTION).insert_one(comment)
    return comment


def comment(comment_id: str) -> dict | None:
    return get_collection(LOCAL_COMMENTS_COLLECTION).find_one({'_id': comment_id})


def delete_comment(comment_id: str) -> None:
    get_collection(LOCAL_COMMENTS_COLLECTION).delete_one({'_id': comment_id})


def comments(video_id: str, limit: int = 200) -> list[dict]:
    """The comments on a video from this server, the latest first."""

    docs = get_collection(LOCAL_COMMENTS_COLLECTION).find({'video_id': video_id})
    return list(docs.sort('posted_at', DESCENDING).limit(limit))
