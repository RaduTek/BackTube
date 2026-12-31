"""Cleans up YouTube's suggestions for a video, and fills in for the bad ones.

YouTube pads the suggestions of less popular videos with whatever is popular in the
server's region, and those of songs with hours-long compilations. These are left out. If
that leaves less than a page, more come from the song's radio on YouTube Music, or for
other videos (and songs without a radio) from a search for the channel and title.
"""

from __future__ import annotations

import re
import unicodedata
from datetime import datetime, timedelta
from typing import Any, Callable, Iterable, Mapping

from config import config
from logger import logger
from .. import links
from ..parsers import parse_count, parse_duration_seconds, parse_published_at
from ..store import feed as feed_store, feed_resolve, video as video_store
from . import FeedItem, music
from .search import SEARCH_PAGE_SIZE, _search_fetch_batch, encode_search_params, search_query_hash

PAGE_SIZE = 20
# How many suggestions to have after filling in: the first page and "load more".
FILL_TARGET = 2 * PAGE_SIZE

MUSIC_CATEGORY = 'Music'
# Anything longer is a compilation, a DJ set or the like, and not a song.
MAX_SONG_SECONDS = 15 * 60
# Trending videos are at most this old. Older suggestions without a word in common with
# the video are left alone, since YouTube picked them for the video's viewers.
TRENDING_AGE = timedelta(days=14)
# With a larger share of trending videos, the others that seem unrelated are padding too.
MAX_TRENDING_SHARE = 0.1
# A continuation of which less than this share is any good ends the list.
MIN_USEFUL_SHARE = 0.25

# Words that say nothing about a video's topic.
_COMMON_WORDS = frozenset(
    'the and for you your with from this that are was not but all how what why who when '
    'its can get has have his her she him they our out one two new now off into '
    'just more most best top ever day days year years time first last full part episode '
    'video videos official officiel oficial music song songs audio lyric lyrics feat '
    'mix live visualiser visualizer channel shorts short movie clip topic records vevo '
    'youtube http https www com hour hours minutes every everything make made real'.split()
)


def _words(*texts: str | None) -> set[str]:
    text = unicodedata.normalize('NFKD', ' '.join(t for t in texts if t)).casefold()
    text = ''.join(char for char in text if not unicodedata.combining(char))
    return {
        word for word in re.findall(r'\w+', text)
        if len(word) > 2 and not word.isdigit() and word not in _COMMON_WORDS
    }


def _plain_title(title: str | None) -> str:
    return ' '.join(re.findall(r'\w+', (title or '').casefold()))


def is_music(video: Mapping[str, Any]) -> bool:
    return video.get('category_name') == MUSIC_CATEGORY or bool(video.get('featured_music'))


def _is_recent(published_text: str | None) -> bool:
    published = parse_published_at(published_text or '')
    return published is not None and datetime.now() - published < TRENDING_AGE


def _by_same_creator(video: Mapping[str, Any], item: Mapping[str, Any]) -> bool:
    """Whether the item is from the video's channel, or from an artist in its title."""

    if video.get('channel_id') and item.get('channel_id') == video['channel_id']:
        return True
    title = f' {_plain_title(video.get("title"))} '
    names = [video.get('channel_name'), *re.split(r' and |, ', item.get('channel_name') or '')]
    own, *others = (_plain_title(name) for name in names)
    return any(name and (name == own or f' {name} ' in title) for name in others)


def _is_long(item: Mapping[str, Any]) -> bool:
    length = item.get('length_text') or ''
    return length.upper() == 'LIVE' or parse_duration_seconds(length) > MAX_SONG_SECONDS


def clean(video: Mapping[str, Any], items: Iterable[FeedItem]) -> tuple[list[FeedItem], list[FeedItem]]:
    """``items`` without those that have nothing to do with ``video``, and the doubtful ones.

    The latter are only worth showing if there is nothing better.
    """

    items = list(items)
    song = is_music(video) and parse_duration_seconds(video.get('duration')) <= MAX_SONG_SECONDS
    # Suggestions for a video about current events are recent too.
    check_age = song or not _is_recent(video.get('published_date'))
    # Not the tags: uploaders add broad ones that match anything
    topic = _words(video.get('title'), video.get('channel_name'))

    kept: list[FeedItem] = []
    unrelated: set[str] = set()
    trending = 0
    for item in items:
        if item.get('type') == 'video' and not _by_same_creator(video, item):
            if song and _is_long(item):
                continue
            if not topic & _words(item.get('title'), item.get('channel_name')):
                if check_age and _is_recent(item.get('published_text')):
                    trending += 1
                    continue
                unrelated.add(item['id'])
        kept.append(item)

    if trending <= len(items) * MAX_TRENDING_SHARE:
        return kept, []
    return (
        [item for item in kept if item['id'] not in unrelated],
        [item for item in kept if item['id'] in unrelated],
    )


def _radio_item(track: Mapping[str, Any]) -> FeedItem:
    """A song of YouTube Music, titled the way music videos are on YouTube."""

    artists = [artist for artist in track.get('artists') or [] if artist.get('name')]
    title = track['title']
    # The "artist" of a user's upload is only the uploader
    if track.get('video_type') != 'UGC' and artists and not any(
        artist['name'].casefold() in title.casefold() for artist in artists
    ):
        title = f'{", ".join(artist["name"] for artist in artists)} - {title}'
    channel_id = (artists[0].get('id') or '') if artists else ''

    item = FeedItem(
        type='video',
        id=track['id'],
        title=title,
        url=links.video_url(track['id']),
        thumbnail_url=links.video_thumbnail_url(track['id']),
        channel_name=artists[0]['name'] if artists else '',
        channel_id=channel_id,
        channel_url=links.channel_url(channel_id) if channel_id else '',
        length_text=track.get('duration_text') or '',
        viewcount_text=track.get('play_count_text') or '',
    )
    if track.get('play_count'):
        item['view_count'] = track['play_count']
    return item


def _radio(video_id: str) -> list[FeedItem]:
    tracks, _ = music.get_song_radio(video_id, 0, FILL_TARGET)
    # For a video it doesn't know, YouTube Music plays the region's charts, which are all
    # audio tracks. A real radio of a video has other videos.
    if all(track.get('video_type') == 'ATV' for track in tracks):
        return []
    items = [_radio_item(track) for track in tracks]
    # What other pages say about a video is more complete, so don't replace it.
    known = video_store.get_many(item['id'] for item in items)
    video_store.merge_many(
        [item for item in items if not (item['id'] in known and known[item['id']].title)],
        source='radio',
    )
    return items


def _search(query: str) -> list[FeedItem]:
    search_params = encode_search_params({'search_type': 'videos'})
    result = feed_store.get_page(
        search_query_hash(query, search_params),
        'search',
        1,
        SEARCH_PAGE_SIZE,
        _search_fetch_batch(query, search_params),
        ttl_minutes=config.store_ttl_minutes,
    )
    items = feed_resolve.resolve_feeditems(result.entries)
    # Search results only have these as text, but the lists of suggestions show the values
    details = []
    for item in items:
        if 'view_count' not in item:
            details.append({
                'id': item['id'],
                'view_count': parse_count(item.get('viewcount_text'), default=None),
                'published_at': parse_published_at(item.get('published_text') or ''),
            })
    video_store.merge_many(details, source='search')
    return items


def _alternatives(video_id: str, video: Mapping[str, Any]) -> list[tuple[str, Callable[[], list[FeedItem]]]]:
    """Where to get other suggestions from, the best first, with descriptions for the log."""

    sources: list[tuple[str, Callable[[], list[FeedItem]]]] = []
    if is_music(video):
        sources.append(('song radio', lambda: _radio(video_id)))
    if title := video.get('title') or '':
        query = f'{video.get("channel_name") or ""} {title}'.strip()
        sources.append((f'search "{query}"', lambda: clean(video, _search(query))[0]))
        sources.append((f'search "{title}"', lambda: clean(video, _search(title))[0]))
    return sources


def first_suggestions(video_id: str, video: Mapping[str, Any], items: Iterable[FeedItem]) -> list[FeedItem]:
    """The good ones of YouTube's first suggestions, and others if those are too few."""

    result, doubtful = clean(video, items)
    seen = {video_id, *(item['id'] for item in result)}
    titles = {_plain_title(video.get('title'))}  # copies of the video itself
    for source, fetch in _alternatives(video_id, video):
        if len(result) >= PAGE_SIZE:
            break
        logger.debug('Recommendations for %s: only %d good ones, trying %s', video_id, len(result), source)
        try:
            more = fetch()
        except Exception:
            logger.exception('Recommendations for %s: %s failed', video_id, source)
            continue
        logger.debug('Recommendations for %s: %s found %d usable videos', video_id, source, len(more))
        for item in more:
            title = _plain_title(item.get('title'))
            if item['id'] in seen or title in titles or len(result) >= FILL_TARGET:
                continue
            seen.add(item['id'])
            titles.add(title)
            result.append(item)
    if len(result) < PAGE_SIZE:
        result += [item for item in doubtful if item['id'] not in seen][:PAGE_SIZE - len(result)]
    return result


def more_suggestions(
    video: Mapping[str, Any],
    items: list[FeedItem],
    seen: set[str],
) -> tuple[list[FeedItem], bool]:
    """The good ones of YouTube's further suggestions, and whether to ask for more."""

    result = [item for item in clean(video, items)[0] if item['id'] not in seen]
    return result, len(result) >= len(items) * MIN_USEFUL_SHARE
