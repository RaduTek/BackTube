import os
from datetime import datetime, timezone
from typing import Callable
from urllib.parse import unquote, urlencode, urlsplit

from flask import Blueprint, abort, current_app, redirect, render_template, request
from werkzeug.exceptions import HTTPException

from config import config
from helpers import cleanup, flash, visitor
from helpers.commit import COMMIT
from helpers.flags import COOKIE_PREFIX, DEFAULT_FLAGS, LAYOUTS, PLAYERS, get_flag, get_flag_bool, get_layout, set_flag
from helpers.pager import create_pager_props
from helpers.player import QUALITY_TAGS, AUDIO_QUALITY_ORDER, _media_abs_path
from helpers.store import history as history_store
from helpers.store import layouts as layouts_store
from helpers.store import views as views_store
from helpers.useragent import browser_name, os_name

backtube_pages = Blueprint("backtube", __name__, url_prefix="/backtube")

PER_PAGE = 30
TOP_LIMIT = 25

# Flash player versions the user can choose from, by preferred_flash_version value.
# "default" is the one that matches the layout.
FLASH_VERSIONS = {'default': 'Default', **{version: version for version in flash.SWF_URLS}}

# The settings page's "Advanced settings" form: field name -> (flag, choices).
ADVANCED_SETTINGS = {
    'player': ('preferred_player', PLAYERS),
    'flash_version': ('preferred_flash_version', FLASH_VERSIONS),
}

# What the settings page's "Recommendations" form did, by its URL's ``recommendations`` value.
RECOMMENDATIONS_NOTES = {
    'saved': 'Settings saved.',
    'reset': 'Settings reset to defaults.',
    'cleared': 'Watch history cleared.',
    'failed': "The watch history couldn't be cleared. Try again later.",
}

PERIOD_LABELS = {
    'day': 'Today',
    'week': 'This week',
    'month': 'This month',
    'all': 'All time',
}

SORT_LABELS = {
    'recent': 'Recently downloaded',
    'views': 'Most viewed',
    'title': 'Title',
}

# Shown in the masthead and mirrored on the footer's first row.
NAV_LINKS = [
    ('/backtube', 'Settings'),
    ('/backtube/stats', 'Statistics'),
    ('/backtube/popular', 'Popular videos'),
    ('/backtube/videos', 'Cached videos'),
]

# The pages drawn with the chosen layout, which the BackTube pages can lead back to.
LAYOUT_ENDPOINTS = {
    'home_route',
    'feed_route',
    'browse_route',
    'movies_route',
    'browse_category_route',
    'search_route',
    'watch_route',
    'playlist_route',
    'all_comments_route',
    'channel.channel_featured_page',
    'channel.channel_about_page',
    'channel.channel_feed_page',
    'channel.channel_videos_page',
}

# The pages that the quick layout switcher has screenshots of, besides the home page.
PAGE_TYPES = {
    'watch_route': 'watch',
    'playlist_route': 'playlist',
    'channel.channel_featured_page': 'channel',
    'channel.channel_about_page': 'channel',
    'channel.channel_feed_page': 'channel',
    'channel.channel_videos_page': 'channel',
}

# Holds the page the user came to the BackTube pages from. Kept until the browser is closed.
RETURN_COOKIE = COOKIE_PREFIX + 'return_url'

_QUALITY_ORDER = QUALITY_TAGS + AUDIO_QUALITY_ORDER


def _file_size(path: str) -> int | None:
    try:
        return os.path.getsize(path)
    except OSError:
        return None


def _media_dir_size() -> int:
    total = 0
    for root, _dirs, files in os.walk(os.path.join(config.cache_dir, 'media')):
        for name in files:
            total += _file_size(os.path.join(root, name)) or 0
    return total


def _saved_qualities(row: dict) -> list[dict]:
    """The row's saved files, best quality first, each with its size on disk."""

    saved = row.get('saved') or {}
    entries = []
    for quality, entry in saved.items():
        file_name = (entry or {}).get('file')
        if quality.startswith('track_'):  # an audio stream, listed as the quality it plays as
            quality = entry.get('quality')
            if not quality or quality in saved:
                continue
        entries.append({
            'quality': quality,
            'type': (entry or {}).get('type', ''),
            'size': _file_size(_media_abs_path(row['video_id'], file_name)) if file_name else None,
        })
    entries.sort(key=lambda e: _QUALITY_ORDER.index(e['quality']) if e['quality'] in _QUALITY_ORDER else 99)
    return entries


def _to_datetime(value) -> datetime | None:
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    if isinstance(value, (int, float)):
        return datetime.fromtimestamp(value, tz=timezone.utc)
    return None


def format_bytes(size: int | None) -> str:
    if size is None:
        return '-'
    value = float(size)
    for unit in ('B', 'KB', 'MB', 'GB'):
        if value < 1024 or unit == 'GB':
            return f'{value:.0f} {unit}' if unit == 'B' else f'{value:.1f} {unit}'
        value /= 1024
    return f'{value:.1f} TB'


def format_date(value) -> str:
    moment = _to_datetime(value)
    return moment.strftime('%Y-%m-%d %H:%M') if moment else '-'


@backtube_pages.app_template_global()
def page_type() -> str:
    """The type of page being drawn, as in its screenshots' names. Empty for any without their own."""

    return PAGE_TYPES.get(request.endpoint, '')


@backtube_pages.app_template_filter('bt_bytes')
def _bytes_filter(size):
    return format_bytes(size)


@backtube_pages.app_template_filter('bt_date')
def _date_filter(value):
    return format_date(value)


@backtube_pages.context_processor
def _nav_context():
    return_url = _layout_url(request.referrer) or _layout_url(request.cookies.get(RETURN_COOKIE)) or '/'
    return {'nav_links': NAV_LINKS, 'return_url': return_url}


@backtube_pages.after_request
def _remember_return_url(response):
    """Save the page the user came from, as the referrer is lost once they save or open another BackTube page."""

    if request.method == 'GET' and (url := _layout_url(request.referrer)):
        response.set_cookie(RETURN_COOKIE, url, path=backtube_pages.url_prefix, samesite='Lax', httponly=True)
    return response


def _layout_url(url: str | None) -> str | None:
    """The path and query of a URL on this site that uses the chosen layout, or else ``None``."""

    return _site_url(url, lambda endpoint: endpoint in LAYOUT_ENDPOINTS)


def local_url(url: str | None) -> str | None:
    """The same for the BackTube pages too: anywhere a user can return to after signing in."""

    return _site_url(url, lambda endpoint: endpoint in LAYOUT_ENDPOINTS or endpoint.startswith(f'{backtube_pages.name}.'))


def _site_url(url: str | None, is_allowed: Callable[[str], bool]) -> str | None:
    if not url:
        return None

    try:
        parts = urlsplit(url)
        if parts.netloc and parts.netloc.lower() != request.host.lower():
            return None
        endpoint, _args = current_app.url_map.bind('').match(unquote(parts.path), method='GET')
    except (ValueError, HTTPException):
        return None
    if not is_allowed(endpoint):
        return None
    return f'{parts.path}?{parts.query}' if parts.query else parts.path


def _current_player() -> str:
    player = get_flag('preferred_player')
    return player if player in PLAYERS else DEFAULT_FLAGS['preferred_player']


def _current_flash_version() -> str:
    version = get_flag('preferred_flash_version')
    return version if version in FLASH_VERSIONS else DEFAULT_FLAGS['preferred_flash_version']


@backtube_pages.get("/", strict_slashes=False)
def settings_page():
    return render_template(
        'backtube/settings.html.j2',
        layouts=LAYOUTS,
        layout=get_layout(),
        players=PLAYERS,
        player=_current_player(),
        default_player=PLAYERS[flash.default_player()],
        flash_versions=FLASH_VERSIONS,
        flash_version=_current_flash_version(),
        saved=request.args.get('saved'),
        has_recommendations=config.recommendations,
        recommendations=get_flag_bool('recommendations'),
        recommendations_note=RECOMMENDATIONS_NOTES.get(request.args.get('recommendations', '')),
    )


def _save_recommendations():
    """Store the "Recommendations" form's setting, or clear the watch history."""

    def back(result: str):
        return redirect(f'/backtube?recommendations={result}#bt-recommendations', code=303)

    if 'clear_history' in request.form:
        return back('cleared' if history_store.clear(visitor.visitor_id()) else 'failed')
    if 'reset' in request.form:
        response = back('reset')
        response.delete_cookie(COOKIE_PREFIX + 'recommendations', path='/', samesite='Lax')
        return response

    response = back('saved')
    # Browsers don't send unchecked checkboxes
    set_flag(response, 'recommendations', 'true' if 'recommendations' in request.form else 'false')
    return response


@backtube_pages.post("/", strict_slashes=False)
def save_settings():
    """Store the submitted form's settings in this browser's cookies.

    A new version opens the page the user came from; the other forms return to themselves.
    Their reset buttons remove the cookies, so that the defaults apply again.
    """

    if request.form.get('form') == 'recommendations':
        return _save_recommendations()

    if 'layout' in request.form:
        fields = {'layout': ('preferred_version', LAYOUTS)}
        target = _layout_url(request.form.get('next')) or '/'
    else:
        fields = ADVANCED_SETTINGS
        target = '/backtube?saved=1#bt-advanced'
        if 'reset' in request.form:
            response = redirect('/backtube?saved=reset#bt-advanced', code=303)
            for flag, _choices in fields.values():
                response.delete_cookie(COOKIE_PREFIX + flag, path='/', samesite='Lax')
            return response

    response = redirect(target, code=303)
    for field, (flag, choices) in fields.items():
        value = request.form.get(field, '')
        if value not in choices:
            abort(400)
        set_flag(response, flag, value)

    # Saving the version already in use ("Go to 2012") isn't a new choice.
    layout = request.form.get('layout')
    if layout and layout != request.cookies.get(COOKIE_PREFIX + 'preferred_version'):
        layouts_store.record_selection(layout)
    return response


@backtube_pages.get("/about")
def about_page():
    return render_template('backtube/about.html.j2', version=config.version)


@backtube_pages.get("/reportbug")
def report_bug_page():
    user_agent = request.headers.get('User-Agent', '')
    return render_template(
        'backtube/reportbug.html.j2',
        details=[
            ('BackTube version', f'{config.version} ({COMMIT})' if COMMIT else config.version),
            ('Layout', LAYOUTS[get_layout()]),
            ('Browser', browser_name(user_agent)),
            ('Operating system', os_name(user_agent)),
            ('User agent', user_agent or 'Not sent'),
        ],
    )


@backtube_pages.get("/stats")
def stats_page():
    return render_template(
        'backtube/stats.html.j2',
        summary={
            'cached': views_store.count_cached(),
            'views_day': views_store.views_since('day'),
            'views_week': views_store.views_since('week'),
            'views_all': views_store.views_since('all'),
            'disk_size': _media_dir_size(),
        },
        layouts=layouts_store.popularity(),
        top=views_store.top_videos('week', limit=5),
        last_cleanup=cleanup.last_run(),
    )


@backtube_pages.get("/popular")
def popular_page():
    period = request.args.get('period', 'week')
    if period not in views_store.PERIODS:
        period = 'week'
    return render_template(
        'backtube/popular.html.j2',
        period=period,
        period_labels=PERIOD_LABELS,
        videos=views_store.top_videos(period, limit=TOP_LIMIT),
        total_views=views_store.views_since(period),
    )


@backtube_pages.get("/videos")
def videos_page():
    query = request.args.get('q', '').strip()
    sort = request.args.get('sort', 'recent')
    if sort not in views_store.SORTS:
        sort = 'recent'
    try:
        page = max(1, int(request.args.get('page', 1)))
    except ValueError:
        page = 1

    rows, total = views_store.list_cached(query, sort, page, PER_PAGE)
    for row in rows:
        row['qualities'] = _saved_qualities(row)

    def page_url(number: int) -> str:
        params = {key: value for key, value in (('q', query), ('sort', sort)) if value}
        params['page'] = number
        return f'/backtube/videos?{urlencode(params)}'

    total_pages = max(1, -(-total // PER_PAGE))
    return render_template(
        'backtube/videos.html.j2',
        query=query,
        sort=sort,
        sort_labels=SORT_LABELS,
        videos=rows,
        total=total,
        pager=create_pager_props(min(page, total_pages), total_pages, page_url),
    )
