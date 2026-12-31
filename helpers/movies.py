"""The film trailers of the 2012 Movies page.

They come from two lists, which are searched for when someone first opens the page and then
archived like the home page's: the year's trailers by genre, and last month's for the new
releases.
"""

from __future__ import annotations

import random
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from config import config
from logger import logger
from . import frontpage
from .frontpage import trailers
from .store import frontpage as frontpage_store

PICKS = 13
MAX_PICKS_PER_GENRE = 2
TOP = 10
MIN_SECTION = 4  # one row
MAX_SECTION = 12


def _stored(sid: str, target: datetime, find: Callable[[], list[dict[str, Any]]]) -> list[dict[str, Any]]:
    """The list stored as ``sid``. Without one, ``find`` runs in the background, and the
    request waits a few seconds for it."""

    def fetch(sid: str, _year: int, _target: datetime, attempts: int = 1) -> None:
        try:
            videos = find()
            if videos:
                frontpage_store.save_ok(sid, '', {'feed_videos': videos})
                logger.info('Archived %d film trailers for %s', len(videos), sid)
            else:
                frontpage_store.save_error(sid, attempts, 'no trailers found')
        except Exception as e:  # network / YouTube errors
            logger.warning('Searching for film trailers for %s failed: %s', sid, e)
            frontpage_store.save_error(sid, attempts, f'{type(e).__name__}: {e}')

    timeout = min(config.frontpage_timeout, frontpage.MAX_SEARCH_WAIT)
    doc = frontpage.ensure_snapshot(sid, target.year, target, fetch, timeout)
    return (doc or {}).get('feed_videos') or []


def genre_trailers(year: int) -> list[dict[str, Any]]:
    return _stored(f'{year}:movies', datetime(year, 1, 1), lambda: trailers.find_genre_trailers(year))


def new_trailers(target: datetime) -> list[dict[str, Any]]:
    """The trailers of the month before ``target``'s, which has none missing."""

    end = target.replace(day=1, hour=0)
    start = (end - timedelta(days=1)).replace(day=1)
    return _stored(f'{start:%Y-%m}:movies', start, lambda: trailers.find_new_trailers(start, end))


def _by_views(videos: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return sorted(videos, key=lambda video: video['view_count'], reverse=True)


def _picks(videos: list[dict[str, Any]], rng: random.Random) -> list[dict[str, Any]]:
    """Popular films of every genre, in an order that changes every hour."""

    counts: dict[str, int] = {}
    picks = []
    for video in _by_views(videos):
        genre = video['category_name']
        if counts.get(genre, 0) < MAX_PICKS_PER_GENRE:
            counts[genre] = counts.get(genre, 0) + 1
            picks.append(video)
    picks = picks[:PICKS]
    rng.shuffle(picks)
    return picks


def get_movies(year: int, now: datetime | None = None) -> dict[str, list[dict[str, Any]]]:
    """``picks`` for the carousel, ``sections`` with a film only once and not among the
    picks, and the ``top`` list, which can repeat them as YouTube's did."""

    target = frontpage.slot_target(year, now)
    films = genre_trailers(year)
    picks = _picks(films, random.Random(f'movies:{frontpage.slot_id(target)}'))
    seen = {video['film_name'].casefold() for video in picks}

    sections = []
    by_genre = {genre: [video for video in films if video['category_name'] == genre] for genre in trailers.GENRES}
    for title, videos in {trailers.NEW_RELEASES: new_trailers(target), **by_genre}.items():
        videos = [video for video in videos if video['film_name'].casefold() not in seen][:MAX_SECTION]
        if len(videos) >= MIN_SECTION:
            seen.update(video['film_name'].casefold() for video in videos)
            sections.append({'title': title, 'videos': videos})
    return {'picks': picks, 'sections': sections, 'top': _by_views(films)[:TOP]}
