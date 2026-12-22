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

2013 kept the shelf layout. Its videos carry their shelf's title in ``section``,
and its place on the page in ``module_view``.

2009 and 2010 used titled modules too (``#feedmodule-*``), each with its own way
of showing videos, kept in ``module_view``. Until mid-2009 there were only two
lists, the promoted and the featured videos.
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
    (('day', 'days', 'dag', 'dagen', 'dia', 'dias', 'día', 'días'), 'day', timedelta(days=1)),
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
    tokens = [t for t in text.rstrip('.').split(' ') if t.lower() not in ('há', 'ago', 'geleden', 'hace')]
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
        time_created = item.find(class_='content-item-time-created') or item.find(class_='yt-lockup-deemphasized-text')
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


# The title of each 2013 shelf, and where the shelf is on the page.
_SHELVES_2013 = (
    ('lohp-newspaper-shelf', 'lead'),
    ('lohp-category-shelf', 'shelf'),
    ('lohp-vertical-shelf', 'side'),
    ('compact-shelf', 'shelf'),  # From late 2013
)


def _shelf_of(item: Tag) -> tuple[str, str]:
    """The title of the shelf a card is in ('' for the lead one), and its place."""

    for class_name, place in _SHELVES_2013:
        shelf = item.find_parent(class_=class_name)
        if shelf is None:
            continue
        title = shelf.select_one('.branded-page-module-title .shelf-title, .branded-page-module-title a')
        return clean_str(title.get_text()) if title and place != 'lead' else '', place
    return '', 'shelf'


def parse_2013(html: str, capture: datetime) -> ParsedFrontpage:
    """Parse the front pages of 2013: the cards of late 2012, in titled shelves."""

    soup = BeautifulSoup(html, features='html.parser')
    videos = _lohp_feed_videos(soup, capture)
    cards: dict[str, Tag] = {}
    for item in soup.find_all(class_='context-data-item'):
        cards.setdefault(str(item.get('data-context-item-id') or ''), item)
    for video in videos:
        section, place = _shelf_of(cards[video['id']])
        video['module_view'] = place
        if section:
            video['section'] = section
    return ParsedFrontpage(feed_videos=videos, spotlight=None, featured=[])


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

def _thumbnail_video_id(item: Tag) -> str:
    for image in item.find_all('img'):
        for attribute in ('src', 'thumb', 'data-thumb'):
            match = re.search(r'/vi/([\w-]{11})/', str(image.get(attribute) or ''))
            if match:
                return match.group(1)
    return ''


def _module_video(link: Tag, item: Tag, capture: datetime, section: str, **found: Any) -> dict[str, Any] | None:
    # Promoted videos link to an ad redirect: only their thumbnail has the id.
    video_id = watch_id_from_url(str(link.get('href', ''))) or _thumbnail_video_id(item)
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
    video_time = item.find(class_='video-time')
    view_count = item.select_one('.video-view-count, .view-count')
    # Rentals show their price in place of the view count.
    views = clean_str(view_count.get_text()) if view_count else ''
    time_created = item.find('span', class_='video-date-added')
    description = item.find('div', class_='video-description')
    fields = {
        'channel_name': channel_name,
        'channel_url': (str(user.get('href', '')) if user else '') or (f'/user/{channel_name}' if channel_name else ''),
        'length_text': clean_str(video_time.get_text()) if video_time else '',
        'view_count': parse_number(views) or None if 'view' in views else None,
        'time_text': time_created.get_text() if time_created else '',
        'description': clean_str(description.get_text()) if description else '',
        'section': section,
    }
    return _video(video_id, title, capture, **{**fields, **found})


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
        header = block.find(class_='module-title') or block.find('h2')
        section = clean_str(header.get_text()) if header else ''
        items = [
            video
            for li in block.select('.video-list-item')
            if (video := _module_list_video(li, capture, section))
        ]
        if not items:
            continue
        if section in ('Spotlight', 'Spotlight Videos'):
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


# --- 2009 and 2010 module layout (#feedmodule-* in #homepage-main-content) ----

def _singleform_video(item: Tag, capture: datetime, section: str) -> dict[str, Any] | None:
    """A video of the "bigthumb" and "compressed" modules: the facts below the
    title are plain lines without classes."""

    link = item.select_one('.video-title a')
    if not isinstance(link, Tag):
        return None
    user = item.select_one('nobr a')
    video_time = item.find(class_='video-time')
    views = next(
        (text for text in (clean_str(div.get_text()) for div in item.select('.feedmodule-singleform-info div'))
         if re.fullmatch(r'[\d,.]+ views?', text)),
        '',
    )
    return _module_video(link, item, capture, section, **{
        'channel_name': clean_str(user.get_text()) if user else '',
        'channel_url': str(user.get('href', '')) if user else '',
        'length_text': clean_str(video_time.get_text()) if video_time else '',
        'view_count': parse_number(views) or None,
    })


def _feedmodule_videos(soup: BeautifulSoup, capture: datetime) -> list[dict[str, Any]]:
    main = soup.find(id='homepage-main-content')
    if not isinstance(main, Tag):
        return []

    videos: list[dict[str, Any]] = []
    section = ''
    for el in main.select(
        '.fm2-titleText, .homepage-block-heading, #hpVideoListHead,'
        ' .video-entry, .feeditem-bigthumb, .feeditem-compressed'
    ):
        classes = el.get('class') or []
        if 'video-entry' in classes:
            link = el.select_one('.video-long-title a, .video-short-title a')
            video = _module_video(link, el, capture, section) if link else None
            view = 'list' if el.find_parent(id='homepage-video-list') else 'grid'
        elif 'feeditem-bigthumb' in classes or 'feeditem-compressed' in classes:
            video = _singleform_video(el, capture, section)
            view = 'bigthumb' if 'feeditem-bigthumb' in classes else 'compressed'
            title = el.select_one('.feeditem-compressed-category-title')
            category = clean_str(title.get_text()) if title else ''
            if video and category:
                video['category'] = category
        else:
            section = clean_str(el.get_text())
            continue
        if video:
            video['module_view'] = view
            rating = el.select_one('.ratingVS')
            if rating and re.fullmatch(r'[0-5](\.\d)?', str(rating.get('title') or '')):
                video['rating'] = float(str(rating['title']))
            videos.append(video)
    return videos


def _guest_editor(soup: BeautifulSoup) -> dict[str, Any] | None:
    """The note on top of the Spotlight module, whose videos are in the feed."""

    module = soup.select_one('#homepage-main-content #feedmodule-FEA')
    comment = module.find(class_='guest-editor-comment') if module else None
    if not module or not comment:
        return None
    title = module.find(class_='fm2-titleText')
    name = module.find(class_='guest-editor-profile-link')
    return {
        'section': clean_str(title.get_text()) if title else '',
        'title': clean_str(name.get_text()) if name else '',
        'description': clean_str(comment.get_text()),
        'items': [],
    }


def parse_2009(html: str, capture: datetime) -> ParsedFrontpage:
    """Parse the front pages of 2009 and 2010."""

    soup = BeautifulSoup(html, features='html.parser')
    spotlight, featured = _module_sidebar(soup, capture)  # From late 2010
    return ParsedFrontpage(
        feed_videos=_feedmodule_videos(soup, capture),
        spotlight=spotlight or _guest_editor(soup),
        featured=featured,
    )


PARSERS: dict[int, Callable[[str, datetime], ParsedFrontpage]] = {
    2009: parse_2009,
    2010: parse_2009,
    2011: parse_2011,
    2012: parse_2012,
    2013: parse_2013,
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
