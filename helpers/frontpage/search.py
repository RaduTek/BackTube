"""Front pages made of YouTube searches for the videos of one week.

For a day of the template year, one search per category finds the most viewed videos
uploaded in the ``WINDOW`` before it (``after:2012-06-08 before:2012-06-15``). The
results are a day's pool of videos. ``arrange`` lays a selection of them out like the
home page of the year, with the hourly slot as its random seed: every worker shows the
same page all hour, and the next hour's page needs no new searches.

``find_year_videos`` finds a category's videos of the whole year, for its own page.
"""

from __future__ import annotations

import random
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from typing import Any

from logger import logger
from ..innertube.search import encode_search_params, get_search_results_innertube
from ..parsers import parse_count, parse_duration_seconds
from .parse import ParsedFrontpage

WINDOW = timedelta(days=7)
# YouTube's limit for most uploads at the time. Also keeps out full films.
MAX_SECONDS = 15 * 60
MAX_PER_CATEGORY = 15
# Fewer videos than this don't make a page: the searches are tried again later.
MIN_POOL_SIZE = 20
# Google blocks addresses that send too many searches at once. Keep the bursts small, and
# stop searching once this many have failed.
PARALLEL_SEARCHES = 3
MAX_FAILURES = 3

MUSIC = 'Music'
# Search terms by section title, in the order of the page. YouTube finds nothing for a
# date range without a term.
CATEGORIES = {
    MUSIC: 'music video',
    'Entertainment': 'trailer',
    'Comedy': 'funny',
    'Sports': 'highlights',
    'Gaming': 'gameplay',
    'Film & Animation': 'animation',
    'Pets & Animals': 'puppy',
    'Howto & Style': 'how to',
    'News & Politics': 'news',
    'Science & Technology': 'review',
    'People & Blogs': 'vlog',
}
# Search terms for a category's videos of a whole year. Over that long, songs and
# children's videos have the most views of any broad term, so these are narrower.
YEAR_TERMS = {
    MUSIC: ('music video', 'official video'),
    'Entertainment': ('trailer', 'interview'),
    'Comedy': ('sketch comedy', 'stand up comedy'),
    'Sports': ('highlights', 'football'),
    'Gaming': ('gameplay', 'video game'),
    'Film & Animation': ('short film', 'stop motion'),
    'Pets & Animals': ('puppy', 'cat'),
    'Howto & Style': ('how to make', 'tutorial'),
    'News & Politics': ('news', 'breaking news'),
    'Science & Technology': ('science', 'review'),
    'People & Blogs': ('vlog', 'video blog'),
    'Travel & Events': ('travel guide', 'trip to'),
}
YEAR_MAX_PER_CHANNEL = 2
SEARCH_PARAMS = encode_search_params({'search_type': 'videos', 'search_sort': 'video_view_count'})

_MUSIC_TITLE = re.compile(
    r'\b(official (\w+ ){0,2}video|music video|video song|full (video )?song|theme song|lyrics?|karaoke|remix|ft|feat)\b',
    re.IGNORECASE,
)
_CHILDRENS = re.compile(
    r"\b(nursery|rhymes|kids'? (songs?|animation|movie)|for (kids|children)|abc song|alphabet|phonics|preschool)\b"
    r'|kidz\b|\bkids$',
    re.IGNORECASE,
)


# --- searching --------------------------------------------------------------

def _mostly_latin(text: str) -> bool:
    letters = [char for char in text if char.isalpha()]
    return sum(char < '\u0250' for char in letters) * 3 >= len(letters) * 2


def fits(entry: dict[str, Any], category: str) -> bool:
    title = entry.get('title') or ''
    return bool(
        entry.get('type') == 'video'
        and entry.get('id')
        and title
        and 0 < parse_duration_seconds(entry.get('length_text')) <= MAX_SECONDS
        and _mostly_latin(title)
        # The most viewed results of any term are often songs.
        and (category == MUSIC or not _MUSIC_TITLE.search(title))
        and not _CHILDRENS.search(title)
        and not _CHILDRENS.search(entry.get('channel_name') or '')
    )


def video_of(entry: dict[str, Any], category: str) -> dict[str, Any]:
    return {
        'type': 'video',
        'id': entry['id'],
        'title': entry['title'],
        'url': entry['url'],
        'thumbnail_url': entry['thumbnail_url'],
        'length_text': entry['length_text'],
        'view_count': parse_count(entry.get('viewcount_text'), default=0),
        'channel_name': entry.get('channel_name') or '',
        'channel_id': entry.get('channel_id') or '',
        'channel_url': entry.get('channel_url') or '',
        'description': entry.get('description') or '',
        'category_name': category,
    }


def _search(term: str, start: datetime, end: datetime, purpose: str) -> list[dict[str, Any]]:
    """The most viewed videos uploaded from ``start`` until the day before ``end``.
    ``purpose`` is for the log."""

    query = f'{term} after:{start:%Y-%m-%d} before:{end:%Y-%m-%d}'
    # YouTube occasionally returns 0 results spuriously; retry once.
    for _ in range(2):
        entries = get_search_results_innertube(query, search_params=SEARCH_PARAMS)['entries']
        logger.debug('Search for %s: "%s" found %d results', purpose, query, len(entries))
        if entries:
            return [dict(entry) for entry in entries]
    return []


def search_all(
    terms: dict[str, str],
    start: datetime,
    end: datetime,
    *,
    purpose: str,
) -> dict[str, list[dict[str, Any]]]:
    """Search for each of the terms, which are by category. A failed one has no results,
    until there are ``MAX_FAILURES`` or all have failed."""

    failures: list[Exception] = []

    def search(category: str) -> list[dict[str, Any]]:
        if len(failures) >= MAX_FAILURES:
            return []
        try:
            return _search(terms[category], start, end, f'{purpose} ({category})')
        except Exception as e:
            logger.warning('Search for %s failed: %s', category, e)
            failures.append(e)
            return []

    with ThreadPoolExecutor(PARALLEL_SEARCHES, thread_name_prefix='frontpage-search') as executor:
        results = dict(zip(terms, executor.map(search, terms)))
    if len(failures) >= min(MAX_FAILURES, len(terms)):
        raise failures[0]
    return results


def find_videos(day: datetime) -> list[dict[str, Any]]:
    """The pool of ``day``: each category's most viewed videos, one per channel.

    A failed search only leaves its category out, until there are ``MAX_FAILURES``.
    """

    videos: list[dict[str, Any]] = []
    seen: set[str] = set()
    for category, entries in search_all(CATEGORIES, day - WINDOW, day, purpose='the home page').items():
        count = 0
        for entry in entries:
            channel = entry.get('channel_id') or entry['id']
            if count == MAX_PER_CATEGORY:
                break
            if not fits(entry, category) or entry['id'] in seen or channel in seen:
                continue
            seen.update((entry['id'], channel))
            count += 1
            videos.append(video_of(entry, category))
    return videos


def find_year_videos(year: int, category: str) -> list[dict[str, Any]]:
    """The most viewed videos of a category that were uploaded in ``year``."""

    videos: dict[str, dict[str, Any]] = {}
    channels: Counter[str] = Counter()
    for term in YEAR_TERMS[category]:
        for entry in _search(term, datetime(year, 1, 1), datetime(year + 1, 1, 1), f'the {category} page'):
            channel = entry.get('channel_id') or entry.get('id')
            if not fits(entry, category) or entry['id'] in videos or channels[channel] == YEAR_MAX_PER_CHANNEL:
                continue
            channels[channel] += 1
            videos[entry['id']] = video_of(entry, category)
    return list(videos.values())


# --- layout -----------------------------------------------------------------

class _Picker:
    """Takes videos out of a pool, each only once."""

    def __init__(self, videos: list[dict[str, Any]], seed: str):
        self.rng = random.Random(seed)
        self.pool: dict[str, list[dict[str, Any]]] = {}
        for video in videos:
            self.pool.setdefault(video['category_name'], []).append(video)
        for items in self.pool.values():
            self.rng.shuffle(items)
        self.categories = list(self.pool)

    def take(self, category: str, count: int, /, **fields: Any) -> list[dict[str, Any]]:
        items = self.pool[category]
        taken, self.pool[category] = items[:count], items[count:]
        return [{**video, **fields} for video in taken]

    def mix(self, count: int, **fields: Any) -> list[dict[str, Any]]:
        """Videos of as many different categories as possible."""

        videos: list[dict[str, Any]] = []
        while len(videos) < count:
            categories = [category for category in self.categories if self.pool[category]]
            if not categories:
                break
            self.rng.shuffle(categories)
            for category in categories[:count - len(videos)]:
                videos += self.take(category, 1, **fields)
        return videos


def _arrange_2009(picker: _Picker) -> list[dict[str, Any]]:
    videos = picker.mix(4, section='Videos Being Watched Now', module_view='bigthumb')
    videos += picker.mix(8, section='Featured Videos', module_view='grid')
    for category in picker.categories:
        videos += picker.take(category, 1, section='Most Popular', module_view='compressed', category=category)
    return videos


def _arrange_2011(picker: _Picker) -> list[dict[str, Any]]:
    videos = picker.mix(8, section='Most Popular')
    for category in picker.categories:
        videos += picker.take(category, 2, section=category)
    return videos


def _arrange_2013(picker: _Picker) -> list[dict[str, Any]]:
    videos = picker.mix(4, section='Popular on YouTube', module_view='lead')
    for category in picker.categories[:-3]:
        videos += picker.take(category, 3, section=category, module_view='shelf')
    for category in picker.categories[-3:]:
        videos += picker.take(category, 4, section=category, module_view='side')
    return videos


def arrange(videos: list[dict[str, Any]], year: int, seed: str) -> ParsedFrontpage:
    """Lay a selection of a day's pool out like the home page of ``year``."""

    picker = _Picker(videos, seed)
    if year in (2009, 2010):
        feed = _arrange_2009(picker)
    elif year == 2011:
        feed = _arrange_2011(picker)
    elif year == 2013:
        feed = _arrange_2013(picker)
    else:
        feed = picker.mix(20)
    # The side column of 2010 to 2012.
    featured = picker.mix(5) if year in (2010, 2011, 2012) else []
    return ParsedFrontpage(feed_videos=feed, spotlight=None, featured=featured)
