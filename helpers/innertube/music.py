"""YouTube Music (music.youtube.com / WEB_REMIX) parsers and fetchers.

Every entity is normalized into a flat dict with a ``type`` of ``song``,
``artist``, ``album`` or ``playlist``:

- ``song``     -- any playable track. ``video_type`` tells an audio-only track
  (``ATV``) apart from a music video (``OMV`` official / ``UGC`` user upload).
- ``artist``   -- an artist channel (``UC...`` browse id).
- ``album``    -- an album/single/EP (``MPREb_...`` browse id). Its track list
  also exists as an ``OLAK5uy_...`` playlist (``playlist_id``).
- ``playlist`` -- a playlist id *without* the ``VL`` browse prefix.

Paged lists (search, playlist/album tracks, radio, discography) go through the
generic feed store; composite pages (artist, song, lyrics) through
:mod:`helpers.store.music`.
"""

import hashlib
import re
from datetime import datetime
from typing import Any, Callable
from urllib.parse import parse_qs, unquote, urlparse

from config import config
from helpers.parsers import parse_count, parse_duration_seconds
from helpers.store import feed as feed_store, music as music_store
from logger import logger

from . import music_client
from .api import InnerTubeError, RequestError
from .utils import get_text


class MusicNotFound(LookupError):
    """The requested music entity does not exist (or YouTube refused it)."""


# Search filter params (the ``params`` of music.youtube.com's filter chips).
MUSIC_SEARCH_PARAMS: dict[str, str] = {
    'songs': 'EgWKAQIIAWoMEA4QChADEAQQCRAF',
    'videos': 'EgWKAQIQAWoMEA4QChADEAQQCRAF',
    'albums': 'EgWKAQIYAWoMEA4QChADEAQQCRAF',
    'artists': 'EgWKAQIgAWoMEA4QChADEAQQCRAF',
    'community_playlists': 'EgeKAQQoAEABagwQDhAKEAMQBBAJEAU=',
    'featured_playlists': 'EgeKAQQoADgBagwQDhAKEAMQBBAJEAU=',
}

RADIO_MAX_TRACKS = 200
THUMBNAIL_SIZE = 544

_PAGE_ARTIST = 'MUSIC_PAGE_TYPE_ARTIST'
_PAGE_USER = 'MUSIC_PAGE_TYPE_USER_CHANNEL'
_PAGE_ALBUM = 'MUSIC_PAGE_TYPE_ALBUM'
_PAGE_PLAYLIST = 'MUSIC_PAGE_TYPE_PLAYLIST'
_PAGE_LYRICS = 'MUSIC_PAGE_TYPE_TRACK_LYRICS'
_PAGE_RELATED = 'MUSIC_PAGE_TYPE_TRACK_RELATED'

_DURATION_RE = re.compile(r'^\d{1,2}(?::\d{2}){1,2}$')
_YEAR_RE = re.compile(r'^(19|20)\d{2}$')
_SEPARATORS = {'', '•', '&', ',', '·'}
_KIND_LABELS = {
    'song', 'video', 'album', 'single', 'ep', 'playlist', 'artist',
    'episode', 'podcast', 'profile', 'station',
}
_FEED_ENTRY_INTERNAL = ('_id', 'feed_id', 'position', 'expires_at')


# --- low-level helpers ------------------------------------------------------

def _runs(text: dict | None) -> list[dict]:
    return (text or {}).get('runs', []) or []


def _browse_endpoint(obj: dict | None) -> dict:
    obj = obj or {}
    return obj.get('navigationEndpoint', obj).get('browseEndpoint', {}) or {}


def _page_type(obj: dict | None) -> str:
    return (
        _browse_endpoint(obj)
        .get('browseEndpointContextSupportedConfigs', {})
        .get('browseEndpointContextMusicConfig', {})
        .get('pageType', '')
    )


def _browse_id(obj: dict | None) -> str:
    return _browse_endpoint(obj).get('browseId', '') or ''


def _watch_endpoint(obj: dict | None) -> dict:
    obj = obj or {}
    return obj.get('navigationEndpoint', obj).get('watchEndpoint', {}) or {}


def _video_type(watch_endpoint: dict) -> str:
    raw = (
        watch_endpoint.get('watchEndpointMusicSupportedConfigs', {})
        .get('watchEndpointMusicConfig', {})
        .get('musicVideoType', '')
    )
    return normalize_video_type(raw)


def normalize_video_type(raw: str | None) -> str:
    """``MUSIC_VIDEO_TYPE_ATV`` -> ``ATV`` (``''`` when unknown)."""

    return (raw or '').removeprefix('MUSIC_VIDEO_TYPE_')


def is_video_track(video_type: str) -> bool:
    """Whether a track has a real video (music video) vs. an audio-only track."""

    return bool(video_type) and video_type not in {'ATV', 'PODCAST_EPISODE'}


def music_thumbnail_url(thumbnails: list[dict] | None, size: int = THUMBNAIL_SIZE) -> str:
    """Largest thumbnail, upscaled to ``size`` for googleusercontent art."""

    if not thumbnails:
        return ''
    url = max(thumbnails, key=lambda t: t.get('width', 0) or 0).get('url', '')
    if url.startswith('//'):
        url = f'https:{url}'
    if 'googleusercontent.com' in url:
        url = re.sub(r'=w\d+-h\d+', f'=w{size}-h{size}', url)
    return url


def _renderer_thumbnail(renderer: dict, key: str = 'thumbnail') -> str:
    return music_thumbnail_url(
        renderer.get(key, {})
        .get('musicThumbnailRenderer', {})
        .get('thumbnail', {})
        .get('thumbnails', [])
    )


def _is_explicit(renderer: dict) -> bool:
    return any(
        badge.get('musicInlineBadgeRenderer', {}).get('icon', {}).get('iconType')
        == 'MUSIC_EXPLICIT_BADGE'
        for badge in (renderer.get('badges') or []) + (renderer.get('subtitleBadges') or [])
    )


def _ref(run: dict) -> dict:
    return {'id': _browse_id(run), 'name': run.get('text', '').strip()}


def classify_runs(runs: list[dict]) -> dict[str, Any]:
    """Sort the metadata runs of a music item into typed fields.

    YT Music packs "artists • album • year • 3:45 • 1.2M plays" into plain run
    lists whose order varies by context, so each run is classified by its link
    page type or its text shape instead of by position.
    """

    info: dict[str, Any] = {
        'artists': [], 'album': None, 'author': None, 'year': '',
        'duration_text': '', 'count_text': '', 'track_count_text': '',
        'kind': '', 'others': [],
    }
    for run in runs:
        text = run.get('text', '').strip()
        if text in _SEPARATORS:
            continue
        page_type = _page_type(run)
        lowered = text.lower()
        if page_type == _PAGE_ARTIST:
            info['artists'].append(_ref(run))
        elif page_type == _PAGE_USER:
            info['author'] = _ref(run)
        elif page_type == _PAGE_ALBUM:
            info['album'] = _ref(run)
        elif _DURATION_RE.match(text):
            info['duration_text'] = text
        elif _YEAR_RE.match(text):
            info['year'] = text
        elif re.search(r'\b(plays?|views?|subscribers?|monthly audience|listeners?)$', lowered):
            info['count_text'] = text
        elif re.search(r'^\d[\d,.]*\+?\s+(songs?|tracks?|videos?|episodes?)$', lowered):
            info['track_count_text'] = text
        elif lowered in _KIND_LABELS:
            info['kind'] = text
        else:
            info['others'].append(text)
    return info


def _artists_or_plain(info: dict) -> list[dict]:
    """Linked artists, or the first unlinked name (artists without a channel)."""

    if info['artists']:
        return info['artists']
    if info['author']:
        return [info['author']]
    if info['others']:
        return [{'id': '', 'name': info['others'][0]}]
    return []


def _song(
    *,
    video_id: str,
    title: str,
    info: dict,
    thumbnail_url: str,
    video_type: str,
    explicit: bool = False,
    track_number: str = '',
    defaults: dict | None = None,
) -> dict:
    song = {
        'type': 'song',
        'id': video_id,
        'title': title,
        'artists': _artists_or_plain(info),
        'album': info['album'],
        'year': info['year'],
        'duration_text': info['duration_text'],
        'duration_seconds': parse_duration_seconds(info['duration_text']),
        'play_count_text': info['count_text'],
        'play_count': parse_count(info['count_text'], default=0),
        'thumbnail_url': thumbnail_url,
        'video_type': video_type,
        'explicit': explicit,
        'track_number': track_number,
    }
    for key, value in (defaults or {}).items():
        if not song.get(key):
            song[key] = value
    return song


def _collection_from_endpoint(
    *,
    page_type: str,
    browse_id: str,
    title: str,
    info: dict,
    thumbnail_url: str,
    explicit: bool = False,
    defaults: dict | None = None,
) -> dict | None:
    if page_type == _PAGE_ARTIST or (page_type == _PAGE_USER and browse_id.startswith('UC')):
        item = {
            'type': 'artist',
            'id': browse_id,
            'name': title,
            'thumbnail_url': thumbnail_url,
        }
        count_text = info['count_text']
        prefix = 'audience' if re.search(r'audience|listeners', count_text, re.I) else 'subscriber'
        item[f'{prefix}_count_text'] = count_text
        item[f'{prefix}_count'] = parse_count(count_text, default=0)
    elif page_type == _PAGE_ALBUM:
        item = {
            'type': 'album',
            'id': browse_id,
            'title': title,
            'artists': _artists_or_plain(info),
            'year': info['year'],
            'album_type': info['kind'] or 'Album',
            'thumbnail_url': thumbnail_url,
            'explicit': explicit,
        }
    elif page_type == _PAGE_PLAYLIST:
        author = info['author'] or (info['artists'][0] if info['artists'] else None)
        if not author and info['others']:
            author = {'id': '', 'name': info['others'][0]}
        if author and not author['id'].startswith('UC'):
            # e.g. "YouTube Charts" links to FEmusic_charts, not a channel.
            author = {'id': '', 'name': author['name']}
        item = {
            'type': 'playlist',
            'id': browse_id.removeprefix('VL'),
            'title': title,
            'author': author or {'id': '', 'name': ''},
            'track_count_text': info['track_count_text'],
            'track_count': parse_count(info['track_count_text'], default=0),
            'view_count_text': info['count_text'],
            'view_count': parse_count(info['count_text'], default=0),
            'thumbnail_url': thumbnail_url,
        }
    else:
        return None
    for key, value in (defaults or {}).items():
        if not item.get(key):
            item[key] = value
    return item


# --- item parsers ------------------------------------------------------------

def parse_list_item(item: dict, defaults: dict | None = None) -> dict | None:
    """Parse a ``musicResponsiveListItemRenderer`` (search/shelf/track rows)."""

    renderer = item.get('musicResponsiveListItemRenderer')
    if not renderer:
        return None

    columns = [
        col.get('musicResponsiveListItemFlexColumnRenderer', {}).get('text', {})
        for col in renderer.get('flexColumns', [])
    ]
    fixed = [
        col.get('musicResponsiveListItemFixedColumnRenderer', {}).get('text', {})
        for col in renderer.get('fixedColumns', [])
    ]
    title_runs = _runs(columns[0]) if columns else []
    title = ''.join(run.get('text', '') for run in title_runs).strip()
    info = classify_runs([run for col in columns[1:] + fixed for run in _runs(col)])
    thumbnail_url = _renderer_thumbnail(renderer)
    explicit = _is_explicit(renderer)
    rank = get_text(
        renderer.get('customIndexColumn', {})
        .get('musicCustomIndexColumnRenderer', {})
        .get('text')
    )
    if rank.isdigit():
        defaults = {**(defaults or {}), 'rank': int(rank)}

    title_watch = _watch_endpoint(title_runs[0]) if title_runs else {}
    video_id = (
        renderer.get('playlistItemData', {}).get('videoId')
        or title_watch.get('videoId')
        or ''
    )
    if video_id:
        overlay_watch = (
            renderer.get('overlay', {})
            .get('musicItemThumbnailOverlayRenderer', {})
            .get('content', {})
            .get('musicPlayButtonRenderer', {})
            .get('playNavigationEndpoint', {})
            .get('watchEndpoint', {})
        )
        return _song(
            video_id=video_id,
            title=title,
            info=info,
            thumbnail_url=thumbnail_url,
            video_type=_video_type(title_watch) or _video_type(overlay_watch),
            explicit=explicit,
            track_number=get_text(renderer.get('index')),
            defaults=defaults,
        )

    endpoint = renderer.get('navigationEndpoint', {})
    return _collection_from_endpoint(
        page_type=_page_type(endpoint),
        browse_id=_browse_id(endpoint),
        title=title,
        info=info,
        thumbnail_url=thumbnail_url,
        explicit=explicit,
        defaults=defaults,
    )


def parse_two_row_item(item: dict, defaults: dict | None = None) -> dict | None:
    """Parse a ``musicTwoRowItemRenderer`` (carousel and grid cards)."""

    renderer = item.get('musicTwoRowItemRenderer')
    if not renderer:
        return None

    title_runs = _runs(renderer.get('title'))
    title = ''.join(run.get('text', '') for run in title_runs).strip()
    info = classify_runs(_runs(renderer.get('subtitle')))
    thumbnail_url = _renderer_thumbnail(renderer, 'thumbnailRenderer')
    explicit = _is_explicit(renderer)
    endpoint = renderer.get('navigationEndpoint', {})

    watch = endpoint.get('watchEndpoint')
    if watch and watch.get('videoId'):
        return _song(
            video_id=watch['videoId'],
            title=title,
            info=info,
            thumbnail_url=thumbnail_url,
            video_type=_video_type(watch),
            explicit=explicit,
            defaults=defaults,
        )

    return _collection_from_endpoint(
        page_type=_page_type(endpoint) or (_page_type(title_runs[0]) if title_runs else ''),
        browse_id=_browse_id(endpoint),
        title=title,
        info=info,
        thumbnail_url=thumbnail_url,
        explicit=explicit,
        defaults=defaults,
    )


def parse_panel_video(item: dict) -> dict | None:
    """Parse a ``playlistPanelVideoRenderer`` (watch queue / radio rows)."""

    renderer = item.get('playlistPanelVideoRenderer')
    if not renderer:
        wrapper = item.get('playlistPanelVideoWrapperRenderer', {})
        renderer = (
            wrapper.get('primaryRenderer', {}).get('playlistPanelVideoRenderer')
        )
    if not renderer or not renderer.get('videoId'):
        return None

    info = classify_runs(_runs(renderer.get('longBylineText')))
    if not info['duration_text']:
        info['duration_text'] = get_text(renderer.get('lengthText'))
    return _song(
        video_id=renderer['videoId'],
        title=get_text(renderer.get('title')),
        info=info,
        thumbnail_url=music_thumbnail_url(
            renderer.get('thumbnail', {}).get('thumbnails', [])
        ),
        video_type=_video_type(renderer.get('navigationEndpoint', {}).get('watchEndpoint', {})),
        explicit=_is_explicit(renderer),
    )


def parse_item(item: dict, defaults: dict | None = None) -> dict | None:
    return (
        parse_list_item(item, defaults)
        or parse_two_row_item(item, defaults)
        or parse_panel_video(item)
    )


def _parse_items(items: list[dict], defaults: dict | None = None) -> tuple[list[dict], str]:
    """Parse shelf items and pull the trailing continuation token, if any."""

    parsed: list[dict] = []
    token = ''
    for item in items:
        if 'continuationItemRenderer' in item:
            token = (
                item['continuationItemRenderer']
                .get('continuationEndpoint', {})
                .get('continuationCommand', {})
                .get('token', '')
            )
            continue
        if entry := parse_item(item, defaults):
            parsed.append(entry)
    return parsed, token


def _next_continuation(shelf: dict) -> str:
    for cont in shelf.get('continuations', []) or []:
        for key in ('nextContinuationData', 'nextRadioContinuationData'):
            if token := cont.get(key, {}).get('continuation'):
                return token
    return ''


# --- feed-store plumbing ---------------------------------------------------

def _clean_entry(entry: dict) -> dict:
    return {k: v for k, v in entry.items() if k not in _FEED_ENTRY_INTERNAL}


def _window(
    feed_id: str,
    feed_type: str,
    start: int,
    count: int,
    fetch: Callable[[str | None], feed_store.Batch],
    max_entries: int | None = None,
) -> tuple[list[dict], bool, dict]:
    """Return ``(entries, has_more, meta)`` for a 0-based window of a feed."""

    if max_entries is not None:
        count = max(0, min(count, max_entries - start))

    # feed_store.ensure() swallows fetch errors (it logs and keeps what it
    # has). A failed *first* page must still surface as 404/502, so capture it
    # and hand back an empty batch -- an empty feed is refetched next time.
    first_page_errors: list[Exception] = []

    def guarded_fetch(token: str | None) -> feed_store.Batch:
        if token:
            return fetch(token)
        try:
            return fetch(token)
        except (MusicNotFound, InnerTubeError) as exc:
            first_page_errors.append(exc)
            return feed_store.Batch(entries=[])

    result = feed_store.get_window(
        feed_id,
        feed_type,
        start,
        max(count, 1),
        guarded_fetch,
        ttl_minutes=config.store_ttl_minutes,
    )
    if first_page_errors and not result.loaded_count:
        raise first_page_errors[0]
    entries = [_clean_entry(e) for e in result.entries[:count]]
    end = start + len(entries)
    has_more = result.loaded_count > end or bool(result.continuation_token)
    if max_entries is not None and end >= max_entries:
        has_more = False
    return entries, has_more, result.doc.get('meta', {}) or {}


def _now() -> int:
    return int(datetime.now().timestamp())


# --- search -------------------------------------------------------------------

def _search_shelf(data: dict) -> dict:
    if cont := data.get('continuationContents', {}).get('musicShelfContinuation'):
        return cont
    sections = (
        data.get('contents', {})
        .get('tabbedSearchResultsRenderer', {})
        .get('tabs', [{}])[0]
        .get('tabRenderer', {})
        .get('content', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    )
    for section in sections:
        if shelf := section.get('musicShelfRenderer'):
            return shelf
    return {}


def search(query: str, kind: str, start: int, count: int) -> tuple[list[dict], bool, int]:
    """Search YT Music with a filter. Returns ``(items, has_more, fetched_at)``."""

    params = MUSIC_SEARCH_PARAMS[kind]
    digest = hashlib.sha1(query.strip().lower().encode()).hexdigest()

    def fetch(token: str | None) -> feed_store.Batch:
        data = (
            music_client.search(continuation=token)
            if token
            else music_client.search(query, params=params)
        )
        shelf = _search_shelf(data)
        items, _ = _parse_items(shelf.get('contents', []))
        return feed_store.Batch(
            entries=items,
            continuation_token=_next_continuation(shelf) or None,
            meta={'query': query, 'kind': kind, 'fetched_at': _now()},
        )

    items, has_more, meta = _window(
        f'music:search:{kind}:{digest}', 'music_search', start, count, fetch,
    )
    return items, has_more, meta.get('fetched_at') or _now()


# --- playlists & albums -----------------------------------------------------

def _responsive_header(data: dict) -> dict:
    sections = (
        data.get('contents', {})
        .get('twoColumnBrowseResultsRenderer', {})
        .get('tabs', [{}])[0]
        .get('tabRenderer', {})
        .get('content', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    )
    for section in sections:
        if header := section.get('musicResponsiveHeaderRenderer'):
            return header
        if editable := section.get('musicEditablePlaylistDetailHeaderRenderer'):
            inner = editable.get('header', {})
            if header := inner.get('musicResponsiveHeaderRenderer'):
                return header
    return {}


def _track_shelf(data: dict) -> dict:
    sections = (
        data.get('contents', {})
        .get('twoColumnBrowseResultsRenderer', {})
        .get('secondaryContents', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    )
    for section in sections:
        for key in ('musicPlaylistShelfRenderer', 'musicShelfRenderer'):
            if shelf := section.get(key):
                return shelf
    return {}


def _parse_collection_header(data: dict) -> dict:
    """Title/author/counts shared by album and playlist pages."""

    header = _responsive_header(data)
    subtitle = classify_runs(_runs(header.get('subtitle')))
    second = classify_runs(_runs(header.get('secondSubtitle')))
    strapline = classify_runs(_runs(header.get('straplineTextOne')))
    description = get_text(
        header.get('description', {})
        .get('musicDescriptionShelfRenderer', {})
        .get('description')
    )
    microformat = data.get('microformat', {}).get('microformatDataRenderer', {})
    canonical = microformat.get('urlCanonical', '')
    playlist_id = parse_qs(urlparse(canonical).query).get('list', [''])[0]

    track_count_text = second['track_count_text']
    duration_text = next(
        (t for t in second['others'] if re.search(r'\b(hours?|minutes?|seconds?)\b', t)),
        '',
    )
    return {
        'title': get_text(header.get('title')) or microformat.get('title', ''),
        'kind': subtitle['kind'],
        'year': subtitle['year'],
        'artists': strapline['artists'],
        'author': (
            strapline['author']
            or (strapline['artists'][0] if strapline['artists'] else None)
            or ({'id': '', 'name': strapline['others'][0]} if strapline['others'] else None)
        ),
        'description': description,
        'track_count_text': track_count_text,
        'track_count': parse_count(track_count_text, default=0),
        'view_count_text': second['count_text'],
        'view_count': parse_count(second['count_text'], default=0),
        'total_duration_text': duration_text,
        'thumbnail_url': _renderer_thumbnail(header) or music_thumbnail_url(
            microformat.get('thumbnail', {}).get('thumbnails', [])
        ),
        'explicit': _is_explicit(header),
        'playlist_id': playlist_id,
    }


def _browse_or_404(browse_id: str, params: str | None = None) -> dict:
    try:
        data = music_client.browse(browse_id, params=params)
    except RequestError as exc:
        if exc.code in (400, 404):
            raise MusicNotFound(browse_id) from exc
        raise
    if not data.get('contents'):
        raise MusicNotFound(browse_id)
    return data


def _continuation_items(data: dict) -> tuple[list[dict], str]:
    """Items + next token from a browse continuation response."""

    for action in data.get('onResponseReceivedActions', []) or []:
        items = action.get('appendContinuationItemsAction', {}).get('continuationItems')
        if items is not None:
            return items, ''
    contents = data.get('continuationContents', {})
    for key in ('musicPlaylistShelfContinuation', 'musicShelfContinuation', 'gridContinuation'):
        if shelf := contents.get(key):
            return shelf.get('contents') or shelf.get('items') or [], _next_continuation(shelf)
    return [], ''


def _tracks_fetcher(
    first_page: Callable[[], tuple[dict, list[dict], str]],
    defaults: Callable[[dict], dict],
) -> Callable[[str | None], feed_store.Batch]:
    def fetch(token: str | None) -> feed_store.Batch:
        if not token:
            meta, raw_items, inline_token = first_page()
            meta['fetched_at'] = _now()
            items, item_token = _parse_items(raw_items, defaults(meta))
            return feed_store.Batch(
                entries=items,
                continuation_token=item_token or inline_token or None,
                total_entries=meta.get('track_count') or None,
                meta=meta,
            )
        data = music_client.browse(continuation=token)
        raw_items, shelf_token = _continuation_items(data)
        items, item_token = _parse_items(raw_items)
        return feed_store.Batch(
            entries=items,
            continuation_token=item_token or shelf_token or None,
        )
    return fetch


def get_playlist(playlist_id: str, start: int, count: int) -> tuple[dict, list[dict], bool]:
    """Playlist metadata + a window of its tracks."""

    playlist_id = playlist_id.removeprefix('VL')

    def first_page() -> tuple[dict, list[dict], str]:
        data = _browse_or_404(f'VL{playlist_id}')
        meta = _parse_collection_header(data)
        meta.update({'type': 'playlist', 'id': playlist_id})
        shelf = _track_shelf(data)
        return meta, shelf.get('contents', []), _next_continuation(shelf)

    tracks, has_more, meta = _window(
        f'music:playlist:{playlist_id}', 'music_playlist', start, count,
        _tracks_fetcher(first_page, lambda meta: {}),
    )
    if not meta.get('title'):
        raise MusicNotFound(playlist_id)
    return meta, tracks, has_more


def get_album(album_id: str, start: int, count: int) -> tuple[dict, list[dict], bool]:
    """Album metadata + a window of its tracks (artist/album/art inherited)."""

    def first_page() -> tuple[dict, list[dict], str]:
        data = _browse_or_404(album_id)
        meta = _parse_collection_header(data)
        meta.update({
            'type': 'album',
            'id': album_id,
            'album_type': meta.get('kind') or 'Album',
        })
        shelf = _track_shelf(data)
        return meta, shelf.get('contents', []), _next_continuation(shelf)

    def defaults(meta: dict) -> dict:
        return {
            'artists': meta.get('artists') or [],
            'album': {'id': album_id, 'name': meta.get('title', '')},
            'year': meta.get('year', ''),
            'thumbnail_url': meta.get('thumbnail_url', ''),
        }

    tracks, has_more, meta = _window(
        f'music:album:{album_id}', 'music_album', start, count,
        _tracks_fetcher(first_page, defaults),
    )
    if not meta.get('title'):
        raise MusicNotFound(album_id)
    return meta, tracks, has_more


# --- artists ------------------------------------------------------------------

_ARTIST_SECTION_TITLES: list[tuple[str, str]] = [
    ('singles', 'singles'),
    ('albums', 'albums'),
    ('fans might also like', 'related'),
    ('similar', 'related'),
    ('featured on', 'playlists'),
    ('playlists', 'playlists'),
    ('videos', 'videos'),
]


def _section_key(title: str) -> str:
    lowered = title.lower()
    for needle, key in _ARTIST_SECTION_TITLES:
        if needle in lowered:
            return key
    return ''


def _artist_header(data: dict) -> dict:
    header = data.get('header', {})
    for key in ('musicImmersiveHeaderRenderer', 'musicVisualHeaderRenderer', 'musicHeaderRenderer'):
        if renderer := header.get(key):
            return renderer
    return {}


def _endpoint_ref(endpoint: dict) -> dict:
    browse = endpoint.get('browseEndpoint', {}) or {}
    return {
        'browse_id': browse.get('browseId', ''),
        'params': unquote(browse.get('params', '') or ''),
    }


def _fetch_artist(artist_id: str) -> dict:
    data = _browse_or_404(artist_id)
    header = _artist_header(data)
    microformat = data.get('microformat', {}).get('microformatDataRenderer', {})
    subscribe = header.get('subscriptionButton', {}).get('subscribeButtonRenderer', {})
    subscriber_text = get_text(subscribe.get('longSubscriberCountText')) or get_text(
        subscribe.get('subscriberCountText')
    )
    audience = classify_runs([{'text': part} for part in microformat.get('description', '').split(' • ')])

    sections: dict[str, dict] = {}
    contents = (
        data.get('contents', {})
        .get('singleColumnBrowseResultsRenderer', {})
        .get('tabs', [{}])[0]
        .get('tabRenderer', {})
        .get('content', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    )
    artist_ref = {'id': artist_id, 'name': get_text(header.get('title'))}
    for section in contents:
        if shelf := section.get('musicShelfRenderer'):
            title_run = (_runs(shelf.get('title')) or [{}])[0]
            endpoint = shelf.get('bottomEndpoint') or title_run.get('navigationEndpoint', {})
            items, _ = _parse_items(shelf.get('contents', []))
            sections.setdefault('songs', {
                'title': title_run.get('text', ''),
                'items': items,
                **_endpoint_ref(endpoint),
            })
        elif carousel := section.get('musicCarouselShelfRenderer'):
            basic = carousel.get('header', {}).get('musicCarouselShelfBasicHeaderRenderer', {})
            title_runs = _runs(basic.get('title'))
            title = ''.join(run.get('text', '') for run in title_runs)
            key = _section_key(title)
            if not key:
                continue
            endpoint = (
                basic.get('moreContentButton', {})
                .get('buttonRenderer', {})
                .get('navigationEndpoint')
                or (title_runs[0].get('navigationEndpoint', {}) if title_runs else {})
            )
            defaults = {'artists': [artist_ref]} if key in ('albums', 'singles') else None
            items, _ = _parse_items(carousel.get('contents', []), defaults)
            if key in sections:
                sections[key]['items'].extend(items)
            else:
                sections[key] = {'title': title, 'items': items, **_endpoint_ref(endpoint)}

    return {
        'type': 'artist',
        'id': artist_id,
        'name': artist_ref['name'] or microformat.get('title', ''),
        'description': get_text(header.get('description')),
        'thumbnail_url': music_thumbnail_url(
            microformat.get('thumbnail', {}).get('thumbnails', [])
        ) or _renderer_thumbnail(header),
        'subscriber_count_text': subscriber_text,
        'subscriber_count': parse_count(subscriber_text, default=0),
        'audience_text': audience['count_text'],
        'audience_count': parse_count(audience['count_text'], default=0),
        'url': microformat.get('urlCanonical', ''),
        'sections': sections,
        'fetched_at': _now(),
    }


def get_artist(artist_id: str) -> dict:
    key = f'artist:{artist_id}'
    if cached := music_store.get_page(key, config.store_ttl_minutes):
        return cached
    artist = _fetch_artist(artist_id)
    if not artist['name']:
        raise MusicNotFound(artist_id)
    music_store.set_page(key, artist)
    return artist


ARTIST_SUBFEEDS = ('songs', 'albums', 'singles', 'videos', 'playlists', 'related')


def get_artist_section(
    artist_id: str, section: str, start: int, count: int,
) -> tuple[dict, list[dict], bool]:
    """``(artist, items, has_more)`` for one artist sub-feed."""

    artist = get_artist(artist_id)
    sec = artist['sections'].get(section) or {'items': [], 'browse_id': '', 'params': ''}
    browse_id = sec.get('browse_id', '')

    # Full lists behind the shelf's "See all" link, when there is one.
    if section in ('songs', 'videos') and browse_id.startswith('VL'):
        _, tracks, has_more = get_playlist(browse_id, start, count)
        return artist, tracks, has_more
    if section in ('albums', 'singles') and browse_id.startswith('MPAD'):
        artist_ref = {'id': artist_id, 'name': artist['name']}

        def fetch(token: str | None) -> feed_store.Batch:
            if token:
                data = music_client.browse(continuation=token)
                raw, next_token = _continuation_items(data)
            else:
                data = _browse_or_404(browse_id, params=sec.get('params') or None)
                grid = _first_grid(data)
                raw, next_token = grid.get('items', []), _next_continuation(grid)
            items, item_token = _parse_items(raw, {'artists': [artist_ref]})
            return feed_store.Batch(
                entries=items,
                continuation_token=item_token or next_token or None,
                meta={'fetched_at': _now()},
            )

        items, has_more, _ = _window(
            f'music:artist:{artist_id}:{section}', 'music_discography', start, count, fetch,
        )
        return artist, items, has_more

    items = sec.get('items', [])
    window = items[start:start + count]
    return artist, window, start + len(window) < len(items)


def _first_grid(data: dict) -> dict:
    sections = (
        data.get('contents', {})
        .get('singleColumnBrowseResultsRenderer', {})
        .get('tabs', [{}])[0]
        .get('tabRenderer', {})
        .get('content', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    )
    for section in sections:
        if grid := section.get('gridRenderer'):
            return grid
    return {}


# --- songs ----------------------------------------------------------------------

def _watch_tabs(data: dict) -> list[dict]:
    return (
        data.get('contents', {})
        .get('singleColumnMusicWatchNextResultsRenderer', {})
        .get('tabbedRenderer', {})
        .get('watchNextTabbedResultsRenderer', {})
        .get('tabs', [])
    )


def _queue_panel(data: dict) -> dict:
    if cont := data.get('continuationContents', {}).get('playlistPanelContinuation'):
        return cont
    for tab in _watch_tabs(data):
        panel = (
            tab.get('tabRenderer', {})
            .get('content', {})
            .get('musicQueueRenderer', {})
            .get('content', {})
            .get('playlistPanelRenderer')
        )
        if panel:
            return panel
    return {}


def _fetch_song(video_id: str) -> dict:
    try:
        player = music_client.player(video_id)
        watch = music_client.next(video_id)
    except RequestError as exc:
        if exc.code in (400, 404):
            raise MusicNotFound(video_id) from exc
        raise

    details = player.get('videoDetails') or {}
    if not details.get('videoId'):
        raise MusicNotFound(video_id)

    current = next(
        (
            song for song in (
                parse_panel_video(item) for item in _queue_panel(watch).get('contents', [])
            )
            if song and song['id'] == video_id
        ),
        None,
    ) or {}

    browse_ids = {'lyrics': '', 'related': ''}
    for tab in _watch_tabs(watch):
        endpoint = tab.get('tabRenderer', {}).get('endpoint', {})
        page_type = _page_type(endpoint)
        if page_type == _PAGE_LYRICS:
            browse_ids['lyrics'] = _browse_id(endpoint)
        elif page_type == _PAGE_RELATED:
            browse_ids['related'] = _browse_id(endpoint)

    microformat = player.get('microformat', {}).get('microformatDataRenderer', {})
    length = int(details.get('lengthSeconds') or 0)
    view_count = int(details.get('viewCount') or microformat.get('viewCount') or 0)
    artists = current.get('artists') or (
        [{'id': details.get('channelId', ''), 'name': details.get('author', '')}]
        if details.get('author') else []
    )
    return {
        'type': 'song',
        'id': video_id,
        'title': details.get('title', '') or current.get('title', ''),
        'artists': artists,
        'album': current.get('album'),
        'year': current.get('year', ''),
        'duration_seconds': length,
        'duration_text': current.get('duration_text', ''),
        'play_count': view_count,
        'play_count_text': '',
        'thumbnail_url': music_thumbnail_url(details.get('thumbnail', {}).get('thumbnails', [])),
        'video_type': normalize_video_type(details.get('musicVideoType')),
        'explicit': current.get('explicit', False),
        'track_number': '',
        'description': microformat.get('description', ''),
        'keywords': details.get('keywords') or microformat.get('tags') or [],
        'published_date': microformat.get('publishDate') or microformat.get('uploadDate') or '',
        'lyrics_browse_id': browse_ids['lyrics'],
        'related_browse_id': browse_ids['related'],
        'fetched_at': _now(),
    }


def get_song(video_id: str) -> dict:
    key = f'song:{video_id}'
    if cached := music_store.get_page(key, config.store_ttl_minutes):
        return cached
    song = _fetch_song(video_id)
    music_store.set_page(key, song)
    return song


def get_song_radio(video_id: str, start: int, count: int) -> tuple[list[dict], bool]:
    """The song's radio (YT Music's endless "up next" mix), capped."""

    radio_id = f'RDAMVM{video_id}'

    def fetch(token: str | None) -> feed_store.Batch:
        data = (
            music_client.next(continuation=token, playlist_id=radio_id)
            if token
            else music_client.next(video_id, playlist_id=radio_id)
        )
        panel = _queue_panel(data)
        items = [
            song for song in (parse_panel_video(item) for item in panel.get('contents', []))
            if song and song['id'] != video_id
        ]
        return feed_store.Batch(
            entries=items,
            continuation_token=_next_continuation(panel) or None,
            meta={'fetched_at': _now()},
        )

    items, has_more, _ = _window(
        f'music:radio:{video_id}', 'music_radio', start, count, fetch,
        max_entries=RADIO_MAX_TRACKS,
    )
    return items, has_more


def get_lyrics(video_id: str) -> dict | None:
    """``{'text', 'source'}`` for a song, or ``None`` when YT Music has none."""

    key = f'lyrics:{video_id}'
    cached = music_store.get_page(key, config.store_ttl_minutes)
    if cached is not None:
        return cached or None

    song = get_song(video_id)
    lyrics: dict = {}
    if browse_id := song.get('lyrics_browse_id'):
        data = music_client.browse(browse_id)
        for section in (
            data.get('contents', {}).get('sectionListRenderer', {}).get('contents', [])
        ):
            if shelf := section.get('musicDescriptionShelfRenderer'):
                lyrics = {
                    'text': get_text(shelf.get('description')),
                    'source': get_text(shelf.get('footer')),
                    'fetched_at': _now(),
                }
                break
    if not lyrics.get('text'):
        logger.debug(f'No lyrics for {video_id}')
        lyrics = {}
    music_store.set_page(key, lyrics)
    return lyrics or None


# --- standard feeds: home & charts --------------------------------------------

GLOBAL_REGION = 'ZZ'

# Chart feed name -> title prefix of the chart playlist on FEmusic_charts.
CHART_PLAYLISTS: dict[str, str] = {
    'trending': 'Trending',
    'top_videos': 'Daily Top Music Videos',
    'top_100_videos': 'Top 100 Music Videos',
    'top_live': 'Top 100 Live Performances',
}


def _single_column_sections(data: dict) -> dict:
    """The ``sectionListRenderer`` (or its continuation) of a browse page."""

    if cont := data.get('continuationContents', {}).get('sectionListContinuation'):
        return cont
    return (
        data.get('contents', {})
        .get('singleColumnBrowseResultsRenderer', {})
        .get('tabs', [{}])[0]
        .get('tabRenderer', {})
        .get('content', {})
        .get('sectionListRenderer', {})
    )


def _shelf(section: dict) -> tuple[str, list[dict]]:
    """``(title, raw_items)`` of a carousel or list shelf section."""

    if carousel := section.get('musicCarouselShelfRenderer'):
        header = carousel.get('header', {}).get('musicCarouselShelfBasicHeaderRenderer', {})
        title = ''.join(run.get('text', '') for run in _runs(header.get('title')))
        return title.strip(), carousel.get('contents', [])
    if shelf := section.get('musicShelfRenderer'):
        title = ''.join(run.get('text', '') for run in _runs(shelf.get('title')))
        return title.strip(), shelf.get('contents', [])
    return '', []


def get_home(start: int, count: int) -> tuple[list[dict], bool, int]:
    """A window of the YT Music home page, flattened across its shelves.

    Every item carries the ``shelf`` title it was listed under. Returns
    ``(items, has_more, fetched_at)``.
    """

    def fetch(token: str | None) -> feed_store.Batch:
        data = (
            music_client.browse(continuation=token)
            if token
            else music_client.browse('FEmusic_home')
        )
        section_list = _single_column_sections(data)
        entries: list[dict] = []
        for section in section_list.get('contents', []):
            title, raw_items = _shelf(section)
            items, _ = _parse_items(raw_items, {'shelf': title} if title else None)
            entries.extend(items)
        return feed_store.Batch(
            entries=entries,
            continuation_token=_next_continuation(section_list) or None,
            meta={'fetched_at': _now()},
        )

    items, has_more, meta = _window('music:home', 'music_home', start, count, fetch)
    return items, has_more, meta.get('fetched_at') or _now()


def normalize_region(region: str | None) -> str:
    """``us`` -> ``US``; ``global``/empty -> ``ZZ``; ``''`` when malformed."""

    value = (region or '').strip()
    if not value or value.lower() == 'global':
        return GLOBAL_REGION
    return value.upper() if re.fullmatch(r'[A-Za-z]{2}', value) else ''


def _chart_country(section_list: dict) -> str:
    for section in section_list.get('contents', []):
        for subheader in section.get('musicShelfRenderer', {}).get('subheaders', []) or []:
            for item in (
                subheader.get('musicSideAlignedItemRenderer', {}).get('startItems', []) or []
            ):
                if button := item.get('musicSortFilterButtonRenderer'):
                    return get_text(button.get('title'))
    return ''


def _fetch_charts(region: str) -> dict:
    data = music_client.browse('FEmusic_charts', form_data={'selectedValues': [region]})
    section_list = _single_column_sections(data)
    country = _chart_country(section_list)
    if region != GLOBAL_REGION and country.lower() == 'global':
        # Unknown country codes silently fall back to the global charts.
        raise MusicNotFound(region)

    playlists: list[dict] = []
    artists: list[dict] = []
    for section in section_list.get('contents', []):
        title, raw_items = _shelf(section)
        items, _ = _parse_items(raw_items, {'shelf': title} if title else None)
        for item in items:
            if item['type'] == 'playlist':
                playlists.append(item)
            elif item['type'] == 'artist':
                artists.append(item)
    if not playlists and not artists:
        raise MusicNotFound(region)
    return {
        'region': region,
        'country': country,
        'playlists': playlists,
        'artists': artists,
        'fetched_at': _now(),
    }


def get_charts(region: str) -> dict:
    """``{'region', 'country', 'playlists', 'artists', 'fetched_at'}``."""

    key = f'charts:{region}'
    if cached := music_store.get_page(key, config.store_ttl_minutes):
        return cached
    charts = _fetch_charts(region)
    music_store.set_page(key, charts)
    return charts


def get_chart_playlist(
    region: str, name: str, start: int, count: int,
) -> tuple[dict, dict, list[dict], bool]:
    """``(charts, playlist, tracks, has_more)`` for a named chart playlist."""

    prefix = CHART_PLAYLISTS[name].lower()
    charts = get_charts(region)
    chart = next(
        (p for p in charts['playlists'] if p['title'].lower().startswith(prefix)),
        None,
    )
    if not chart:
        raise MusicNotFound(f'{region}:{name}')
    playlist, tracks, has_more = get_playlist(chart['id'], start, count)
    return charts, playlist, tracks, has_more
