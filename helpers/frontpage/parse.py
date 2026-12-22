"""Parsers for archived YouTube front pages.

Each supported template year registers a parser in ``PARSERS``. A parser takes
the raw capture HTML plus the capture time and returns a ``ParsedFrontpage``:
the main feed videos and, when the layout has them, the sidebar spotlight and
featured lists. Video dicts are ``FeedItem``-shaped so they can be rendered and
serialized like every other feed in the app.

2012 had two logged-out home page layouts: the guide layout (``div.feed-page``
plus a ``#video-sidebar``) used for most of the year, and the "lohp" shelf
layout (``.context-data-item`` cards) rolled out late in the year.

2011 used titled modules (``.top-videos-module`` and friends) until the guide
layout replaced them in December. Module videos carry their title in
``section`` so the template can rebuild the page.
"""

from __future__ import annotations

import re
from datetime import datetime, timedelta
from typing import Any, Callable, TypedDict
from urllib import parse as urlparse

from bs4 import BeautifulSoup, Tag

from logger import logger


class ParsedFrontpage(TypedDict):
    feed_videos: list[dict[str, Any]]
    spotlight: dict[str, Any] | None
    featured: list[dict[str, Any]]


# --- small text helpers ----------------------------------------------------

def clean_str(s: str | None) -> str:
    return re.sub(r'\s+', ' ', s or '').strip()


def parse_number(s: str | None, default: int = 0) -> int:
    digits = re.sub(r'[^\d]', '', clean_str(s).split(' ', 1)[0])
    return int(digits) if digits else default


def parse_duration(s: str | None) -> int:
    total = 0
    for part in clean_str(s).split(':'):
        if not part.isdigit():
            return 0
        total = total * 60 + int(part)
    return total


_REL_UNITS: dict[str, tuple[str, timedelta]] = {}
for _names, _unit, _delta in (
    (('minute', 'minutes', 'minuto', 'minutos', 'minuut', 'minuten'), 'minute', timedelta(minutes=1)),
    (('hour', 'hours', 'uur', 'hora', 'horas'), 'hour', timedelta(hours=1)),
    (('day', 'days', 'dag', 'dagen', 'dia', 'dias'), 'day', timedelta(days=1)),
    (('week', 'weeks', 'semana', 'semanas', 'weken'), 'week', timedelta(weeks=1)),
    (('month', 'months', 'mes', 'meses', 'maand', 'maanden'), 'month', timedelta(days=30)),
    (('year', 'years', 'ano', 'anos', 'jaar'), 'year', timedelta(days=365)),
):
    for _name in _names:
        _REL_UNITS[_name] = (_unit, _delta)


def parse_rel_date(s: str | None, base: datetime) -> tuple[datetime | None, str]:
    """Parse "2 days ago" (and a few localized variants) relative to ``base``.

    Returns the absolute publish time (``base`` minus the delta) and the text
    normalized to English, or ``(None, original_text)`` when unrecognised.
    """

    text = clean_str(s)
    tokens = [t for t in text.split(' ') if t not in ('há', 'ago', 'geleden', 'hace')]
    if len(tokens) < 2 or not tokens[0].isdigit():
        return None, text
    unit = _REL_UNITS.get(tokens[1].lower())
    if unit is None:
        return None, text
    amount = int(tokens[0])
    name, delta = unit
    plural = 's' if amount != 1 else ''
    return base - delta * amount, f'{amount} {name}{plural} ago'


def watch_id_from_url(url: str) -> str:
    query = urlparse.parse_qs(urlparse.urlparse(url).query)
    return (query.get('v') or [''])[0]


def strip_query(url: str) -> str:
    return url.split('?', 1)[0]


def _video(
    video_id: str,
    title: str,
    capture: datetime,
    **fields: Any,
) -> dict[str, Any]:
    video: dict[str, Any] = {
        'type': 'video',
        'id': video_id,
        'title': title,
        'url': f'/watch?v={video_id}',
        'thumbnail_url': f'https://i.ytimg.com/vi/{video_id}/hqdefault.jpg',
    }
    channel_url = fields.pop('channel_url', '')
    if channel_url:
        video['channel_url'] = strip_query(channel_url)
    channel_name = fields.pop('channel_name', '')
    if channel_name:
        video['channel_name'] = channel_name
        video['channel_handle'] = channel_name
    length_text = fields.pop('length_text', '')
    if length_text:
        video['length_text'] = length_text
        video['duration_seconds'] = parse_duration(length_text)
    time_text = fields.pop('time_text', '')
    if time_text:
        published_at, normalized = parse_rel_date(time_text, capture)
        video['published_text'] = normalized
        if published_at:
            video['published_at'] = published_at
    video.update({k: v for k, v in fields.items() if v not in (None, '')})
    return video


# --- 2012 guide layout (div.feed-page + #video-sidebar) ---------------------

def _guide_feed_videos(soup: BeautifulSoup, capture: datetime) -> list[dict[str, Any]]:
    feed = soup.find('div', class_='feed-page')
    if not isinstance(feed, Tag):
        return []

    videos: list[dict[str, Any]] = []
    for li in feed.find_all('li'):
        link = li.find('a', class_='title')
        if not isinstance(link, Tag):
            continue
        video_id = watch_id_from_url(str(link.get('href', '')))
        if not video_id:
            continue

        user = li.find('a', class_='yt-user-name')
        if not isinstance(user, Tag):
            owner = li.find(class_='feed-item-owner')
            user = owner.find('a') if isinstance(owner, Tag) else None
        time_created = li.find('span', class_='time-created') or li.find(class_='feed-item-time')
        description = li.find('div', class_='description')
        view_count = li.find('span', class_='view-count')
        video_time = li.find('span', class_='video-time')

        videos.append(_video(
            video_id,
            clean_str(link.get_text()),
            capture,
            channel_name=clean_str(user.get_text()) if isinstance(user, Tag) else '',
            channel_url=str(user.get('href', '')) if isinstance(user, Tag) else '',
            view_count=parse_number(view_count.get_text()) if view_count else None,
            time_text=time_created.get_text() if time_created else '',
            description=clean_str(description.get_text(' ')) if description else '',
            length_text=clean_str(video_time.get_text()) if video_time else '',
        ))
    return videos


def _sidebar_videos(ul: Tag | None, capture: datetime) -> list[dict[str, Any]]:
    if not isinstance(ul, Tag):
        return []
    videos: list[dict[str, Any]] = []
    for li in ul.find_all('li'):
        anchor = li.find('a')
        if not isinstance(anchor, Tag):
            continue
        video_id = watch_id_from_url(str(anchor.get('href', '')))
        if not video_id:
            continue
        title_el = li.find('span', class_='title')
        user = li.find('span', class_='yt-user-name')
        video_time = li.find('span', class_='video-time')
        view_count = li.find('span', class_='view-count')
        title = ''
        if isinstance(title_el, Tag):
            # The visible text is truncated ("..."); the title attribute is not.
            title = clean_str(str(title_el.get('title') or '') or title_el.get_text())
        videos.append(_video(
            video_id,
            title,
            capture,
            channel_name=clean_str(user.get_text()) if user else '',
            channel_url=f'/user/{clean_str(user.get_text())}' if user else '',
            length_text=clean_str(video_time.get_text()) if video_time else '',
            view_count=parse_number(view_count.get_text()) if view_count else None,
        ))
    return videos


def _guide_sidebar(soup: BeautifulSoup, capture: datetime) -> tuple[dict | None, list[dict]]:
    sidebar = soup.find('div', id='video-sidebar')
    if not isinstance(sidebar, Tag):
        return None, []

    spotlight: dict[str, Any] | None = None
    featured: list[dict[str, Any]] = []
    for header in sidebar.find_all('h3'):
        header_text = clean_str(header.get_text())
        if header_text == 'Spotlight':
            title = header.find_next_sibling('h2')
            description = header.find_next_sibling('p')
            items = _sidebar_videos(header.find_next_sibling('ul'), capture)
            if items:
                spotlight = {
                    'title': clean_str(title.get_text()) if title else '',
                    'description': clean_str(description.get_text()) if description else '',
                    'items': items,
                }
        elif header_text == 'Featured':
            featured = _sidebar_videos(header.find_next_sibling('ul'), capture)
    return spotlight, featured


# --- late 2012 "lohp" shelf layout (.context-data-item cards) ---------------

def _lohp_feed_videos(soup: BeautifulSoup, capture: datetime) -> list[dict[str, Any]]:
    videos: list[dict[str, Any]] = []
    seen: set[str] = set()
    for item in soup.find_all(class_='context-data-item'):
        if item.get('data-context-item-type', 'video') != 'video':
            continue
        video_id = str(item.get('data-context-item-id') or '')
        if not video_id or video_id in seen:
            continue
        seen.add(video_id)

        user = item.find(class_='yt-user-name')
        username = clean_str(str(item.get('data-context-item-user') or ''))
        time_created = item.find(class_='content-item-time-created')
        description = item.find(class_='lohp-blog-headline')

        videos.append(_video(
            video_id,
            clean_str(str(item.get('data-context-item-title') or '')),
            capture,
            channel_name=username or (clean_str(user.get_text()) if user else ''),
            channel_url=(
                str(user.get('href', '')) if isinstance(user, Tag) and user.get('href')
                else (f'/user/{username}' if username else '')
            ),
            view_count=parse_number(str(item.get('data-context-item-views') or ''), default=0) or None,
            length_text=clean_str(str(item.get('data-context-item-time') or '')),
            time_text=time_created.get_text() if time_created else '',
            description=clean_str(description.get_text()) if description else '',
        ))
    return videos


def parse_2012(html: str, capture: datetime) -> ParsedFrontpage:
    soup = BeautifulSoup(html, features='html.parser')

    feed_videos = _guide_feed_videos(soup, capture)
    spotlight, featured = _guide_sidebar(soup, capture)
    if not feed_videos:
        feed_videos = _lohp_feed_videos(soup, capture)

    return ParsedFrontpage(
        feed_videos=feed_videos,
        spotlight=spotlight,
        featured=featured,
    )


# --- 2011 module layout (#homepage-main-content + #homepage-side-content) ----

def _module_video(link: Tag, item: Tag, capture: datetime, section: str) -> dict[str, Any] | None:
    video_id = watch_id_from_url(str(link.get('href', '')))
    title = clean_str(str(link.get('title') or '') or link.get_text())
    if not video_id or not title:
        return None
    user = item.select_one('.video-username a')
    # List entries have a plain "by name" instead of a link.
    byline = next(
        (t for t in (clean_str(e.get_text()) for e in item.select('span.stat')) if t.startswith('by ')),
        '',
    )
    channel_name = clean_str(user.get_text()) if user else byline[3:]
    video_time = item.find('span', class_='video-time')
    view_count = item.select_one('.video-view-count, .view-count')
    # Rentals show their price in place of the view count.
    views = clean_str(view_count.get_text()) if view_count else ''
    time_created = item.find('span', class_='video-date-added')
    description = item.find('div', class_='video-description')
    return _video(
        video_id,
        title,
        capture,
        channel_name=channel_name,
        channel_url=(str(user.get('href', '')) if user else '') or (f'/user/{channel_name}' if channel_name else ''),
        length_text=clean_str(video_time.get_text()) if video_time else '',
        view_count=parse_number(views) or None if 'view' in views else None,
        time_text=time_created.get_text() if time_created else '',
        description=clean_str(description.get_text()) if description else '',
        section=section,
    )


def _module_list_video(li: Tag, capture: datetime, section: str) -> dict[str, Any] | None:
    link = li.find('a', class_='video-list-item-link')
    title = li.find('span', class_='title')
    if not isinstance(link, Tag) or not isinstance(title, Tag):
        return None
    # The full title is on the span, not on the link.
    link['title'] = str(title.get('title') or '') or title.get_text()
    return _module_video(link, li, capture, section)


def _module_feed_videos(soup: BeautifulSoup, capture: datetime) -> list[dict[str, Any]]:
    main = soup.find(id='homepage-main-content')
    if not isinstance(main, Tag):
        return []

    videos: list[dict[str, Any]] = []
    section = ''
    # Modules are nested inconsistently, but each title precedes its videos.
    for el in main.select('.fm2-title h2, .video-entry, .video-list-item'):
        if el.name == 'h2':
            section = clean_str(el.get_text())
            continue
        if el.name == 'li':
            video = _module_list_video(el, capture, section)
        else:
            link = el.select_one('.video-long-title a, .video-short-title a')
            video = _module_video(link, el, capture, section) if link else None
        if video:
            videos.append(video)
    return videos


def _module_sidebar(soup: BeautifulSoup, capture: datetime) -> tuple[dict | None, list[dict]]:
    spotlight: dict[str, Any] | None = None
    featured: list[dict[str, Any]] = []
    for block in soup.select('.homepage-side-block'):
        header = block.find(class_='module-title')
        section = clean_str(header.get_text()) if header else ''
        items = [
            video
            for li in block.select('.video-list-item')
            if (video := _module_list_video(li, capture, section))
        ]
        if not items:
            continue
        if section == 'Spotlight':
            title = block.find('h3')
            description = block.find(class_='guest-editor-comment')
            spotlight = {
                'title': clean_str(title.get_text()) if title else '',
                'description': clean_str(description.get_text()) if description else '',
                'items': items,
            }
        else:
            featured.extend(items)
    return spotlight, featured


def parse_2011(html: str, capture: datetime) -> ParsedFrontpage:
    soup = BeautifulSoup(html, features='html.parser')
    feed_videos = _module_feed_videos(soup, capture)
    if not feed_videos:
        return parse_2012(html, capture)  # December 2011 captures

    spotlight, featured = _module_sidebar(soup, capture)
    return ParsedFrontpage(
        feed_videos=feed_videos,
        spotlight=spotlight,
        featured=featured,
    )


PARSERS: dict[int, Callable[[str, datetime], ParsedFrontpage]] = {
    2011: parse_2011,
    2012: parse_2012,
}


def parse_frontpage(year: int, html: str, capture: datetime) -> ParsedFrontpage:
    parser = PARSERS.get(year)
    if parser is None:
        raise ValueError(f'No front page parser for {year}')
    try:
        return parser(html, capture)
    except Exception:
        logger.exception('Front page parser for %s failed', year)
        return ParsedFrontpage(feed_videos=[], spotlight=None, featured=[])
