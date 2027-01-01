"""What signed-in users do on this server: history, ratings, subscriptions, playlists and
comments. All of it stays here; nothing is sent to YouTube.

A user's lists have IDs like YouTube's playlists. The built-in ones have the short IDs that
YouTube's own scripts use (``LISTS``), and stand for the list of whoever is signed in. The
playlists users make start with ``BT``. All are private to their user.
"""

from __future__ import annotations

import re
import time
from concurrent.futures import ThreadPoolExecutor, wait

from flask import g

from logger import logger

from . import accounts, links
from .formats import format_relative_date
from .innertube.channel import get_channel_videos_page
from .parsers import parse_published_at
from .registration import find_channel
from .store import channel as channel_store
from .store import feed_resolve
from .store import history as history_store
from .store import library as library_store
from .store import users as users_store

VIDEO_ID = re.compile(r'[\w-]{11}', re.ASCII)
CHANNEL_ID = re.compile(r'UC[\w-]{22}', re.ASCII)

HISTORY, LIKED = 'HL', 'LL'
# The playlists that every user has: the IDs in URLs, and the store's names
BUILT_IN = {'WL': library_store.WATCH_LATER, 'FL': library_store.FAVORITES}
LISTS = {HISTORY: 'History', LIKED: 'Liked videos', 'WL': 'Watch Later', 'FL': 'Favorites'}

MAX_TITLE = 150
MAX_COMMENT = 500
MAX_COMMENTS_PER_WINDOW = 30


class LibraryError(Exception):
    """Why something couldn't be done, in words for the user."""


class TooManyComments(LibraryError):
    pass


# --- lists of videos ------------------------------------------------------------------

def is_list_id(list_id: str) -> bool:
    """Whether this is a list of a user here, and not a playlist on YouTube."""

    return list_id in LISTS or library_store.is_playlist_id(list_id)


def _playlist(user: dict, list_id: str) -> dict:
    if list_id in BUILT_IN:
        return library_store.built_in(user['_id'], BUILT_IN[list_id])
    playlist = library_store.playlist(user['_id'], list_id) if library_store.is_playlist_id(list_id) else None
    if not playlist:
        raise LibraryError("That playlist doesn't exist.")
    return playlist


def get_list(user: dict, list_id: str, page: int, page_size: int) -> dict:
    """One page of a user's list: ``title``, ``count``, and ``videos`` as thin documents."""

    start = (max(page, 1) - 1) * page_size
    if list_id == HISTORY:
        docs, count = history_store.page(history_store.user_viewer(user['_id']), start, page_size)
        title = LISTS[HISTORY]
    elif list_id == LIKED:
        docs, count = library_store.liked(user['_id'], start, page_size)
        title = LISTS[LIKED]
    else:
        playlist = _playlist(user, list_id)
        docs = library_store.playlist_videos(playlist['_id'], start, page_size)
        count, title = library_store.count_videos(playlist['_id']), playlist['title']
    return {'id': list_id, 'title': title, 'count': count, 'start': start, 'videos': docs}


def _fill(item: dict, doc: dict) -> dict:
    """Complete a video's details with those saved in the list, as the cache forgets them."""

    saved = doc.get('video') or {}
    for name in ('title', 'channel_name', 'channel_id', 'length_text'):
        item[name] = item.get(name) or saved.get(name, '')
    item['title'] = item['title'] or doc['video_id']
    if not item.get('channel_url') and item['channel_id']:
        item['channel_url'] = links.channel_url(item['channel_id'])
    return item


def list_items(docs: list[dict]) -> list[dict]:
    """A list's videos as ``FeedItem``s."""

    items = feed_resolve.resolve_feeditems([{'id': doc['video_id'], 'type': 'video'} for doc in docs])
    return [_fill(item, doc) for item, doc in zip(items, docs)]


def playlist_page(list_id: str, page: int, page_size: int) -> tuple[dict, list[dict], bool]:
    """A list the way YouTube's playlists are read, to play it: its metadata, a page of
    ``PlaylistVideo``s, and whether there are more. Raises ``ValueError`` if it isn't the
    signed-in user's."""

    user = accounts.current_user()
    if not user:
        raise ValueError('Sign in to see this playlist.')
    try:
        found = get_list(user, list_id, page, page_size)
    except LibraryError as error:
        raise ValueError(str(error)) from error
    entries = feed_resolve.resolve_playlist_videos([
        {'id': doc['video_id'], 'playlist_index': found['start'] + position}
        for position, doc in enumerate(found['videos'], 1)
    ], list_id)
    channel = accounts.channel_of(user) or {}
    meta = {
        'title': found['title'],
        'video_count': found['count'],
        'video_count_text': str(found['count']),
        'play_all_url': f'/playlist?list={list_id}',
        'owner_name': accounts.display_name(user),
        'owner_channel_id': channel.get('id', ''),
        'owner_url': links.channel_url(channel['id']) if channel else '/my_playlists',
        'owner_thumbnail_url': channel.get('thumbnail_url', ''),
    }
    videos = [_fill(entry, doc) for entry, doc in zip(entries, found['videos'])]
    return meta, videos, found['start'] + len(videos) < found['count']


def clean_title(title: str) -> str:
    title = ' '.join(title.split())
    if not title:
        raise LibraryError('Enter a name for the playlist.')
    return title[:MAX_TITLE]


def create_playlist(user: dict, title: str) -> dict:
    playlist = library_store.create_playlist(user['_id'], clean_title(title))
    if not playlist:
        raise LibraryError('You have too many playlists.')
    return playlist


def video_ids(text: str) -> list[str]:
    found = [video_id for video_id in text.split(',') if VIDEO_ID.fullmatch(video_id)]
    if not found:
        raise LibraryError('That video could not be found.')
    return found[:100]


def add_videos(user: dict, list_id: str, ids: list[str]) -> None:
    playlist = _playlist(user, list_id)
    for video_id in ids:
        if not library_store.add_video(playlist['_id'], video_id):
            raise LibraryError('That playlist is full.')


def remove_videos(user: dict, list_id: str, ids: list[str]) -> None:
    """Take videos out of any of the user's lists."""

    for video_id in ids:
        if list_id == HISTORY:
            history_store.remove(history_store.user_viewer(user['_id']), video_id)
        elif list_id == LIKED:
            library_store.rate(user['_id'], video_id, '')
        else:
            library_store.remove_video(_playlist(user, list_id)['_id'], video_id)


def playlist_choices(video_id: str = '') -> list[dict]:
    """The signed-in user's Favorites and own playlists, to add a video to: their
    ``id``, ``title``, ``count``, and whether they have it (``has``)."""

    user = accounts.current_user()
    if not user:
        return []
    favorites = library_store.built_in(user['_id'], library_store.FAVORITES)
    own = library_store.playlists(user['_id'])
    having = library_store.playlists_with([favorites['_id'], *(p['_id'] for p in own)], video_id) if video_id else set()
    return [
        {
            'id': 'FL', 'title': favorites['title'], 'has': favorites['_id'] in having,
            'count': library_store.count_videos(favorites['_id']),
        },
        *({
            'id': playlist['_id'], 'title': playlist['title'], 'has': playlist['_id'] in having,
            'count': playlist['count'],
        } for playlist in own),
    ]


# --- ratings --------------------------------------------------------------------------

def my_rating(video_id: str) -> str:
    """'like', 'dislike' or '': what the signed-in user thinks of a video."""

    user = accounts.current_user()
    if not user or not video_id:
        return ''
    try:
        return library_store.rating(user['_id'], video_id)
    except Exception:
        logger.exception('library: could not read a rating')
        return ''


# --- subscriptions --------------------------------------------------------------------

def my_subscriptions() -> list[dict]:
    """The signed-in user's channels. Read once per request, as pages have many buttons."""

    if 'subscriptions' not in g:
        g.subscriptions = []
        if user := accounts.current_user():
            try:
                g.subscriptions = library_store.subscriptions(user['_id'])
            except Exception:
                logger.exception('library: could not read the subscriptions')
    return g.subscriptions


def is_subscribed(channel_id: str) -> bool:
    return any(channel['id'] == channel_id for channel in my_subscriptions())


def subscribe(user: dict, channel_id: str) -> None:
    if not CHANNEL_ID.fullmatch(channel_id):
        raise LibraryError('That channel could not be found.')
    record = channel_store.get(channel_id)
    if record and record.channel_name:
        channel = {
            'id': channel_id, 'name': record.channel_name,
            'handle': (record.channel_handle or '').lstrip('@'),
            'thumbnail_url': record.thumbnail_url or '',
        }
    else:
        channel = find_channel(channel_id)
    if not channel:
        raise LibraryError('That channel could not be found.')
    library_store.subscribe(user['_id'], channel)
    g.pop('subscriptions', None)


# How long the feed waits for YouTube. Channels that take longer are there the next time.
FEED_TIMEOUT_SECONDS = 8
FEED_TTL_MINUTES = 60
FEED_VIDEOS_PER_CHANNEL = 10
_feed_pool = ThreadPoolExecutor(max_workers=8, thread_name_prefix='subscriptions')


def _latest_videos(channel_id: str) -> list[dict]:
    page = get_channel_videos_page(channel_id, 'dd', ttl_minutes=FEED_TTL_MINUTES)
    return [item for item in page['entries'] if item.get('type') == 'video'][:FEED_VIDEOS_PER_CHANNEL]


def channel_feed(channel_id: str) -> tuple[dict, list[dict]] | None:
    """One of the signed-in user's channels and its latest videos. ``None`` if they aren't
    subscribed to it."""

    channel = next((channel for channel in my_subscriptions() if channel['id'] == channel_id), None)
    return (channel, _latest_videos(channel_id)) if channel else None


def subscription_videos(limit: int = 60) -> list[dict]:
    """The latest videos of the signed-in user's channels, the newest first."""

    started = time.monotonic()
    tasks = [_feed_pool.submit(_latest_videos, channel['id']) for channel in my_subscriptions()]
    done, waiting = wait(tasks, timeout=FEED_TIMEOUT_SECONDS)
    for task in waiting:
        task.cancel()
    if waiting:
        logger.info('library: %d of %d channels took over %.0f s', len(waiting), len(tasks), time.monotonic() - started)

    dated = []
    for task in tasks:
        if task not in done:
            continue
        try:
            videos = task.result()
        except Exception:
            logger.exception("library: could not load a channel's videos")
            continue
        for video in videos:
            published = video.get('published_at') or parse_published_at(video.get('published_text') or '')
            if published:
                dated.append((published.replace(tzinfo=None), video))
    dated.sort(key=lambda pair: pair[0], reverse=True)
    return [video for _published, video in dated[:limit]]


# --- comments -------------------------------------------------------------------------

def comment_block() -> str:
    """Why the signed-in user can't comment yet, or '' if they can."""

    user = accounts.current_user()
    if not user:
        return 'Sign in to post a comment.'
    if accounts.channel_of(user):
        return ''
    if user.get('channel_status') == 'pending':
        return 'You can comment once the admin has approved your channel.'
    return 'Link a YouTube channel to your account to post comments.'


def _as_page_comment(comment: dict) -> dict:
    """A comment of this server like those of YouTube, as the templates expect it."""

    channel = comment['channel']
    user = accounts.current_user()
    return {
        'id': comment['_id'],
        'text': comment['text'],
        'author_name': channel['name'],
        'author_handle': channel.get('handle', ''),
        'author_channel_id': channel['id'],
        'author_channel_url': links.channel_url(channel['id']),
        'author_avatar_url': channel.get('thumbnail_url', ''),
        'published_text': format_relative_date(comment['posted_at']),
        'like_count': '',
        'reply_count': '',
        'is_pinned': False,
        'is_verified': False,
        'is_creator': False,
        'is_local': True,
        'can_delete': bool(user) and (user['_id'] == comment['user'] or accounts.is_admin()),
    }


def with_local_comments(video_id: str, comments: dict, page: int = 1) -> dict:
    """Put this server's comments above YouTube's, on the first page."""

    if page != 1:
        return comments
    try:
        local = [_as_page_comment(comment) for comment in library_store.comments(video_id)]
    except Exception:
        logger.exception("library: could not read this server's comments")
        return comments
    return {**comments, 'comments': local + list(comments['comments'])} if local else comments


def post_comment(user: dict, video_id: str, text: str) -> dict:
    if reason := comment_block():
        raise LibraryError(reason)
    if not VIDEO_ID.fullmatch(video_id):
        raise LibraryError('That video could not be found.')
    text = text.replace('\r\n', '\n').strip()
    if not text:
        raise LibraryError('Write a comment first.')
    if len(text) > MAX_COMMENT:
        raise LibraryError(f'Comments have at most {MAX_COMMENT} characters.')
    posted = users_store.count_attempt(f"comment:{user['_id']}", accounts.ATTEMPT_WINDOW)
    if posted > MAX_COMMENTS_PER_WINDOW:
        raise TooManyComments('You are commenting too often. Try again in 15 minutes.')
    return _as_page_comment(library_store.add_comment(user['_id'], video_id, accounts.channel_of(user), text))


def delete_comment(user: dict, comment_id: str) -> None:
    comment = library_store.comment(comment_id)
    if not comment:
        return
    if comment['user'] != user['_id'] and not accounts.is_admin():
        raise LibraryError("You can't delete that comment.")
    library_store.delete_comment(comment_id)
