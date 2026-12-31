"""Hourly historical front page.

For the current UTC hour, show popular videos from the same time of the template year
(e.g. 2012), found with YouTube searches (``search``). The searches run once per day of
each year and their results are archived in Mongo with no TTL.

With ``frontpage_scrape`` on, the page is what youtube.com's front page really looked like
at that month, day and hour, as captured by the Wayback Machine (``wayback``). These slots
are archived too, and the searches fill in for a slot with no usable capture, or while a
first fetch is still running.

If the searches fail as well, videos are sampled from a playlist, if one is configured,
using the slot id as the random seed so every worker shows the same set all hour.
"""

from __future__ import annotations

import random
import threading
from datetime import datetime, timedelta, timezone
from typing import Any, Callable, Literal, TypedDict

from config import config
from logger import logger
from ..parsers import parse_count
from ..store import frontpage as frontpage_store
from . import search, wayback
from .parse import PARSERS, parse_frontpage

DEFAULT_YEAR = 2012
FALLBACK_SIZE = 20
FALLBACK_MAX_PAGES = 2
NETWORK_TIMEOUT = 30
MAX_CAPTURE_TRIES = 3
MAX_SEARCH_WAIT = 4  # seconds; the searches usually take one or two


class Frontpage(TypedDict):
    slot_id: str
    target: datetime
    source: Literal['wayback', 'search', 'playlist', 'none']
    capture_ts: str
    captured_at: datetime | None
    videos: list[dict[str, Any]]
    spotlight: dict[str, Any] | None
    featured: list[dict[str, Any]]


# --- slot -------------------------------------------------------------------

def template_year(version: str | None) -> int:
    """Map a template version flag (e.g. '2012') to its year."""

    try:
        year = int(str(version or '').strip())
    except ValueError:
        return DEFAULT_YEAR
    return year if 2005 <= year <= 2030 else DEFAULT_YEAR


def slot_target(year: int, now: datetime | None = None) -> datetime:
    """The current UTC hour moved to ``year`` (naive UTC). Feb 29 maps to Feb 28
    in non-leap years."""

    now = (now or datetime.now(timezone.utc)).astimezone(timezone.utc)
    hour = now.replace(minute=0, second=0, microsecond=0, tzinfo=None)
    try:
        return hour.replace(year=year)
    except ValueError:
        return hour.replace(year=year, day=28)


def slot_id(target: datetime) -> str:
    return target.strftime('%Y-%m-%dT%H')


# --- fetching ---------------------------------------------------------------

def fetch_slot(sid: str, year: int, target: datetime, attempts: int = 1) -> None:
    """Find, download and parse the capture nearest to ``target``; store the
    outcome. Runs after this worker has claimed the slot."""

    try:
        timestamps = wayback.find_captures(target, config.frontpage_window_hours, NETWORK_TIMEOUT)
        if not timestamps:
            frontpage_store.save_miss(sid, 'no captures in window')
            return

        for timestamp in timestamps[:MAX_CAPTURE_TRIES]:
            html = wayback.download_capture(timestamp, NETWORK_TIMEOUT)
            data = parse_frontpage(year, html, wayback.parse_timestamp(timestamp))
            if data['feed_videos']:
                frontpage_store.save_ok(sid, timestamp, dict(data))
                logger.info(
                    'Archived front page %s from capture %s (%d videos)',
                    sid, timestamp, len(data['feed_videos']),
                )
                return
            logger.warning('Front page capture %s had no videos', timestamp)

        frontpage_store.save_miss(sid, 'no parseable captures')
    except Exception as e:  # network / archive.org errors
        logger.exception('Fetching front page slot %s failed', sid)
        frontpage_store.save_error(sid, attempts, f'{type(e).__name__}: {e}')


def search_id(day: datetime) -> str:
    return day.strftime('%Y-%m-%d:search')


def fetch_search(sid: str, year: int, day: datetime, attempts: int = 1) -> None:
    """Search for the videos of ``day`` and store them. Runs after this worker has
    claimed the slot."""

    try:
        videos = search.find_videos(day)
        if len(videos) < search.MIN_POOL_SIZE:
            frontpage_store.save_error(sid, attempts, f'only {len(videos)} videos found')
            return
        frontpage_store.save_ok(sid, '', {'feed_videos': videos})
        logger.info('Archived %d videos for the front pages of %s', len(videos), day.date())
    except Exception as e:  # network / YouTube errors
        logger.exception('Searching for front page videos of %s failed', day.date())
        frontpage_store.save_error(sid, attempts, f'{type(e).__name__}: {e}')


def ensure_snapshot(
    sid: str,
    year: int,
    target: datetime,
    fetch: Callable[[str, int, datetime, int], None] = fetch_slot,
    timeout: float | None = None,
) -> dict | None:
    """Return the stored snapshot, starting ``fetch`` when the slot is due.

    A first fetch runs in a background thread; the request waits up to ``timeout``
    (by default ``frontpage_timeout``) seconds for it and then serves whatever is stored.
    """

    doc = frontpage_store.get(sid)
    if (doc and doc.get('status') == 'ok') or not frontpage_store.can_retry(doc):
        return doc
    if not frontpage_store.try_claim(sid, target, doc):
        return doc

    attempts = int((doc or {}).get('attempts') or 0) + 1
    thread = threading.Thread(
        target=fetch,
        args=(sid, year, target, attempts),
        name=f'frontpage-{sid}',
        daemon=True,
    )
    thread.start()
    thread.join(config.frontpage_timeout if timeout is None else timeout)
    return frontpage_store.get(sid)


def stored_pool(target: datetime) -> tuple[list[dict[str, Any]], bool]:
    """The stored videos for the day of ``target``, or else for the latest day of the
    week before it, and whether they are the day's own."""

    for days in range(search.WINDOW.days + 1):
        doc = frontpage_store.get(search_id(target - timedelta(days=days)))
        if doc and doc.get('status') == 'ok':
            return doc.get('feed_videos') or [], days == 0
    return [], False


def search_pool(year: int, target: datetime) -> list[dict[str, Any]]:
    """The videos found for the day of ``target``. Until those are stored, the videos
    of the last few days are used, and only without any does the request wait."""

    videos, current = stored_pool(target)
    if current:
        return videos

    day = target.replace(hour=0)
    timeout = 0 if videos else min(config.frontpage_timeout, MAX_SEARCH_WAIT)
    doc = ensure_snapshot(search_id(day), year, day, fetch_search, timeout)
    if doc and doc.get('status') == 'ok':
        return doc.get('feed_videos') or []
    return videos


# --- fallback playlist ------------------------------------------------------

def _playlist_videos(playlist_id: str) -> list[dict[str, Any]]:
    from ..innertube.playlist import get_playlist_page

    videos: list[dict[str, Any]] = []
    for page_number in range(1, FALLBACK_MAX_PAGES + 1):
        page = get_playlist_page(playlist_id, page_number)
        for entry in page['entries']:
            video_id = entry.get('video_id') or ''
            if not video_id or not entry.get('title'):
                continue  # deleted / private
            videos.append({
                'type': 'video',
                'id': video_id,
                'title': entry['title'],
                'url': f'/watch?v={video_id}',
                'thumbnail_url': entry.get('thumbnail_url') or f'https://i.ytimg.com/vi/{video_id}/hqdefault.jpg',
                'length_text': entry.get('length_text') or '',
                'viewcount_text': entry.get('viewcount_text') or '',
                'view_count': parse_count(entry.get('viewcount_text'), default=0),
                'channel_name': entry.get('channel_name') or '',
                'channel_id': entry.get('channel_id') or '',
                'channel_url': entry.get('channel_url') or '',
            })
        if not page.get('continuation_token'):
            break
    return videos


def fallback_videos(sid: str, limit: int = FALLBACK_SIZE) -> list[dict[str, Any]]:
    """A per-slot deterministic sample of the fallback playlist."""

    playlist_id = config.frontpage_playlist.strip()
    if not playlist_id:
        return []
    try:
        videos = _playlist_videos(playlist_id)
    except Exception:
        logger.exception('Loading front page fallback playlist %s failed', playlist_id)
        return []
    rng = random.Random(f'{playlist_id}:{sid}')
    return rng.sample(videos, min(limit, len(videos)))


# --- serving ----------------------------------------------------------------

def _fill_from_store(videos: list[dict]) -> list[dict]:
    """Fill a missing duration or channel from the video metadata store."""

    missing = [v['id'] for v in videos if not v.get('length_text') or not v.get('channel_name')]
    if not missing:
        return videos
    from ..store import video as video_store

    try:
        records = video_store.get_many(missing)
    except Exception:
        return videos
    for video in videos:
        rec = records.get(video['id'])
        if rec is None:
            continue
        if not video.get('length_text') and rec.length_text:
            video['length_text'] = rec.length_text
        if not video.get('channel_name') and rec.channel_name:
            video['channel_name'] = rec.channel_name
            video['channel_url'] = video.get('channel_url') or rec.channel_url or ''
    return videos


def get_frontpage(
    year: int,
    now: datetime | None = None,
    *,
    use_archive: bool = True,
) -> Frontpage:
    """Return the front page for the current hour of ``year``.

    ``use_archive=False`` skips Wayback captures, and prefers the playlist, if one is
    configured, to the searches.
    """

    target = slot_target(year, now)
    sid = slot_id(target)

    doc = None
    if use_archive and config.frontpage_scrape and year in PARSERS:
        doc = ensure_snapshot(sid, year, target)

    if doc and doc.get('status') == 'ok' and doc.get('feed_videos'):
        capture_ts = doc.get('capture_ts') or ''

        def prepare(videos: list[dict]) -> list[dict]:
            return _fill_from_store(list(videos or []))

        spotlight = doc.get('spotlight')
        if spotlight:
            spotlight = {**spotlight, 'items': prepare(spotlight.get('items') or [])}
        return Frontpage(
            slot_id=sid,
            target=target,
            source='wayback',
            capture_ts=capture_ts,
            captured_at=wayback.parse_timestamp(capture_ts) if capture_ts else None,
            videos=prepare(doc['feed_videos']),
            spotlight=spotlight,
            featured=prepare(doc.get('featured') or []),
        )

    page = Frontpage(
        slot_id=sid,
        target=target,
        source='none',
        capture_ts='',
        captured_at=None,
        videos=[],
        spotlight=None,
        featured=[],
    )
    if not use_archive and (videos := fallback_videos(sid)):
        return {**page, 'source': 'playlist', 'videos': videos}
    if pool := search_pool(year, target):
        data = search.arrange(pool, year, sid)
        return {**page, 'source': 'search', 'videos': data['feed_videos'], 'featured': data['featured']}
    if use_archive and (videos := fallback_videos(sid)):
        return {**page, 'source': 'playlist', 'videos': videos}
    return page
