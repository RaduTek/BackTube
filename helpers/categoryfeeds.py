"""The videos of a category, from the year of the layout.

A category's page starts with this week's videos of the home page's searches, and goes on
with videos of the whole year. The searches for the latter run when someone first opens
the category, and are archived like the home page's.
"""

from __future__ import annotations

import random
from datetime import datetime
from functools import partial
from typing import Any

from config import config
from logger import logger
from . import frontpage
from .frontpage import search
from .homepage import CATEGORY_DISPLAY_NAMES
from .store import frontpage as frontpage_store

# "Popular" is made of these categories' lists, and any others that are already stored.
POPULAR_CATEGORIES = ('music', 'entertainment', 'comedy')
MAX_POPULAR_PER_CATEGORY = 7
MAX_TRENDING_PER_CATEGORY = 4


def _year_id(year: int, slug: str) -> str:
    return f'{year}:{slug}'


def _fetch_year(slug: str, sid: str, year: int, target: datetime, attempts: int = 1) -> None:
    """Search for the videos of a category and store them. Runs after this worker has
    claimed the list."""

    try:
        videos = search.find_year_videos(year, CATEGORY_DISPLAY_NAMES[slug])
        if videos:
            frontpage_store.save_ok(sid, '', {'feed_videos': videos})
            logger.info('Archived %d %s videos of %s', len(videos), slug, year)
        else:
            frontpage_store.save_error(sid, attempts, 'no videos found')
    except Exception as e:  # network / YouTube errors
        logger.warning('Searching for %s videos of %s failed: %s', slug, year, e)
        frontpage_store.save_error(sid, attempts, f'{type(e).__name__}: {e}')


def year_videos(year: int, slug: str, *, fetch: bool = True) -> list[dict[str, Any]]:
    """The most viewed videos of a category in ``year``. ``fetch=False`` only looks for
    a stored list."""

    sid = _year_id(year, slug)
    if fetch:
        timeout = min(config.frontpage_timeout, frontpage.MAX_SEARCH_WAIT)
        doc = frontpage.ensure_snapshot(sid, year, datetime(year, 1, 1), partial(_fetch_year, slug), timeout)
    else:
        doc = frontpage_store.get(sid)
    return (doc or {}).get('feed_videos') or []


def _most_viewed(videos: list[dict[str, Any]], per_category: int, limit: int) -> list[dict[str, Any]]:
    """The most viewed videos, without letting music videos take every place."""

    counts: dict[str, int] = {}
    seen: set[str] = set()
    result: list[dict[str, Any]] = []
    for video in sorted(videos, key=lambda video: video['view_count'], reverse=True):
        category = video['category_name']
        if video['id'] in seen or counts.get(category, 0) == per_category:
            continue
        seen.add(video['id'])
        counts[category] = counts.get(category, 0) + 1
        result.append(video)
    return result[:limit]


def get_category_videos(
    slug: str,
    year: int,
    limit: int = 20,
    now: datetime | None = None,
) -> list[dict[str, Any]]:
    """The videos of a category, of "trending" (this week's most viewed) or of "popular"
    (the year's). A category's selection changes every hour, and has its two parts in
    ``section``. Empty if the searches fail."""

    target = frontpage.slot_target(year, now)
    if slug == 'trending':
        return _most_viewed(frontpage.search_pool(year, target), MAX_TRENDING_PER_CATEGORY, limit)
    if slug == 'popular':
        videos = [
            video
            for category in CATEGORY_DISPLAY_NAMES
            for video in year_videos(year, category, fetch=category in POPULAR_CATEGORIES)
        ]
        return _most_viewed(videos, MAX_POPULAR_PER_CATEGORY, limit)
    if slug not in CATEGORY_DISPLAY_NAMES:
        return []

    name = CATEGORY_DISPLAY_NAMES[slug]
    week = [{**video, 'section': 'This Week'} for video in frontpage.search_pool(year, target) if video['category_name'] == name]
    ids = {video['id'] for video in week}
    rest = [{**video, 'section': 'This Year'} for video in year_videos(year, slug) if video['id'] not in ids]
    rng = random.Random(f'{slug}:{frontpage.slot_id(target)}')
    rng.shuffle(week)
    rng.shuffle(rest)
    return (week + rest)[:limit]


def get_browse_videos(
    year: int,
    slugs: list[str],
    popular_limit: int,
    limit: int,
    now: datetime | None = None,
) -> tuple[list[dict[str, Any]], dict[str, list[dict[str, Any]]]]:
    """This week's most viewed videos, and up to ``limit`` others of each category. Never
    searches for a category: one without videos this week has those of the year, if they
    are already stored."""

    target = frontpage.slot_target(year, now)
    pool = frontpage.search_pool(year, target)
    popular = _most_viewed(pool, MAX_TRENDING_PER_CATEGORY, popular_limit)
    used = {video['id'] for video in popular}
    rng = random.Random(f'browse:{frontpage.slot_id(target)}')

    by_category = {}
    for slug in slugs:
        name = CATEGORY_DISPLAY_NAMES[slug]
        videos = [video for video in pool if video['category_name'] == name and video['id'] not in used]
        if not videos:
            videos = [video for video in year_videos(year, slug, fetch=False) if video['id'] not in used]
        by_category[slug] = rng.sample(videos, min(limit, len(videos)))
        used.update(video['id'] for video in by_category[slug])
    return popular, by_category
