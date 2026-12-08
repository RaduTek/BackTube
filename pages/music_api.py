"""Flask routing for the YouTube Music GData-style API (``/feeds/api/music``).

Mirrors the legacy GData v2 conventions (Atom XML, ``q``, ``start-index``,
``max-results``, ``format``, ``openSearch`` totals and ``rel="next"`` links)
for music entities:

    /feeds/api/music/songs?q=                 song search
    /feeds/api/music/songs/<id>               song entry
    /feeds/api/music/songs/<id>/related       song radio
    /feeds/api/music/songs/<id>/lyrics        lyrics entry
    /feeds/api/music/videos?q=                music video search
    /feeds/api/music/artists?q=               artist search
    /feeds/api/music/artists/<id>             artist entry
    /feeds/api/music/artists/<id>/<sub>       songs|albums|singles|videos|playlists|related
    /feeds/api/music/albums?q=                album search
    /feeds/api/music/albums/<id>              album feed (tracks)
    /feeds/api/music/playlists?q=&type=       playlist search (community|featured)
    /feeds/api/music/playlists/<id>           playlist feed (tracks)
    /feeds/api/music/standardfeeds/home       home page shelves (mixed, ytm:shelf)
    /feeds/api/music/standardfeeds[/<region>]/<feed>
        charts | top_artists | trending | top_videos | top_100_videos | top_live
        (region: ISO country code or "global"; default global)
"""

import re
from datetime import datetime

from flask import Blueprint, Response, abort, request

from helpers.gdata import feeds, params
from helpers.gdata import music as builders
from helpers.innertube import music
from helpers.innertube.api import InnerTubeError
from helpers.parsers import timestamp_to_iso8601
from logger import logger


bp = Blueprint('music_api', __name__)

PAGE_SIZE = 20
MAX_RESULTS = 50

_ID_RE = re.compile(r'^[A-Za-z0-9_-]{2,80}$')
_SEARCH_TITLES = {
    'songs': 'Songs',
    'videos': 'Music videos',
    'artists': 'Artists',
    'albums': 'Albums',
    'community_playlists': 'Playlists',
    'featured_playlists': 'Featured playlists',
}
_SEARCH_KINDS = {
    'songs': 'music.song',
    'videos': 'music.song',
    'artists': 'music.artist',
    'albums': 'music.album',
    'community_playlists': 'music.playlist',
    'featured_playlists': 'music.playlist',
}


@bp.errorhandler(music.MusicNotFound)
def _not_found(error: Exception) -> Response:
    return _error('Not found.', 404)


@bp.errorhandler(400)
def _bad_request(error: Exception) -> Response:
    return _error('Bad request.', 400)


@bp.errorhandler(404)
def _route_not_found(error: Exception) -> Response:
    return _error('Not found.', 404)


@bp.errorhandler(InnerTubeError)
def _upstream_error(error: Exception) -> Response:
    logger.warning(f'YouTube Music request failed: {error}')
    return _error('Unable to retrieve data from YouTube Music.', 502)


# --- helpers -------------------------------------------------------------

def _error(message: str, status: int) -> Response:
    return Response(message, status=status, content_type='text/plain; charset=utf-8')


def _checked_id(value: str) -> str:
    value = (value or '').strip()
    if not _ID_RE.match(value):
        abort(400)
    return value


def _query() -> str:
    return (request.args.get('q') or request.args.get('vq') or '').strip()


def _pagination() -> tuple[int, int]:
    return params.pagination(PAGE_SIZE, MAX_RESULTS)


def _updated(timestamp: int | float | None = None) -> str:
    return timestamp_to_iso8601(timestamp or datetime.now().timestamp())


def _music_url(path: str) -> str:
    return f'{feeds.base_url()}/feeds/api/music/{path}'


def _feed(
    *,
    feed_id: str,
    title: str,
    kind: str,
    entries: list[dict],
    start_index: int,
    max_results: int,
    has_more: bool,
    updated: str,
    known_total: int = 0,
    alternate_url: str = '',
    collection: dict | None = None,
    author: dict | None = None,
    region: dict | None = None,
) -> Response:
    total_results = feeds.estimate_total(start_index, len(entries), has_more, known_total)
    if has_more and not known_total:
        # A short window with more upstream must still emit rel="next".
        total_results = max(total_results, start_index + max_results)
    context: dict = {}
    if author and author.get('name'):
        context = {
            'author_name': author['name'],
            'author_uri': _music_url(f'artists/{author["id"]}') if author.get('id') else '',
            'author_user_id': author.get('id', ''),
        }
    return feeds.atom_response(
        'api/music/feed.xml.j2',
        feed_id=feed_id,
        title=title,
        kind=kind,
        entries=entries,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=updated,
        links=feeds.feed_links(
            self_url=request.url,
            alternate_url=alternate_url,
            next_url=params.next_url(start_index, max_results, total_results),
        ),
        collection=collection,
        region=region,
        **context,
    )


def _search_feed(kind: str, path: str) -> Response:
    query = _query()
    if not query:
        return _error('The q query parameter is required.', 400)

    start_index, max_results = _pagination()
    items, has_more, fetched_at = music.search(query, kind, start_index - 1, max_results)
    updated = _updated(fetched_at)
    requested_itags = params.requested_formats()
    entries = [
        builders.build_item(item, requested_itags=requested_itags, updated=updated)
        for item in items
    ]
    return _feed(
        feed_id=f'tag:youtube.com,2008:music:{path}',
        title=f'YouTube Music {_SEARCH_TITLES[kind]} matching: {query}',
        kind=_SEARCH_KINDS[kind],
        entries=entries,
        start_index=start_index,
        max_results=max_results,
        has_more=has_more,
        updated=updated,
    )


def _track_entries(tracks: list[dict], start_index: int, updated: str) -> list[dict]:
    requested_itags = params.requested_formats()
    return [
        builders.build_song(
            track,
            requested_itags=requested_itags,
            updated=updated,
            position=start_index + offset,
        )
        for offset, track in enumerate(tracks)
    ]


# --- search -------------------------------------------------------------

@bp.get('/feeds/api/music/songs', strict_slashes=False)
def songs_search() -> Response:
    return _search_feed('songs', 'songs')


@bp.get('/feeds/api/music/videos', strict_slashes=False)
def videos_search() -> Response:
    return _search_feed('videos', 'videos')


@bp.get('/feeds/api/music/artists', strict_slashes=False)
def artists_search() -> Response:
    return _search_feed('artists', 'artists')


@bp.get('/feeds/api/music/albums', strict_slashes=False)
def albums_search() -> Response:
    return _search_feed('albums', 'albums')


@bp.get('/feeds/api/music/playlists', strict_slashes=False)
def playlists_search() -> Response:
    playlist_type = (request.args.get('type') or 'community').strip().lower()
    if playlist_type not in ('community', 'featured'):
        return _error('The type query parameter must be community or featured.', 400)
    return _search_feed(f'{playlist_type}_playlists', 'playlists')


# --- songs ----------------------------------------------------------------

@bp.get('/feeds/api/music/songs/<song_id>', strict_slashes=False)
def song_entry(song_id: str) -> Response:
    song = music.get_song(_checked_id(song_id))
    item = builders.build_song(
        song,
        requested_itags=params.requested_formats(),
        updated=_updated(song.get('fetched_at')),
    )
    return feeds.atom_response('api/music/entry.xml.j2', entry_kind='song', item=item)


@bp.get('/feeds/api/music/songs/<song_id>/related', strict_slashes=False)
def song_related(song_id: str) -> Response:
    song_id = _checked_id(song_id)
    song = music.get_song(song_id)
    start_index, max_results = _pagination()
    tracks, has_more = music.get_song_radio(song_id, start_index - 1, max_results)
    updated = _updated()
    return _feed(
        feed_id=f'tag:youtube.com,2008:music:song:{song_id}:related',
        title=f'Songs related to: {song["title"]}',
        kind='music.song',
        entries=_track_entries(tracks, start_index, updated),
        start_index=start_index,
        max_results=max_results,
        has_more=has_more,
        updated=updated,
        alternate_url=f'{feeds.base_url()}/watch?v={song_id}',
    )


@bp.get('/feeds/api/music/songs/<song_id>/lyrics', strict_slashes=False)
def song_lyrics(song_id: str) -> Response:
    song_id = _checked_id(song_id)
    lyrics = music.get_lyrics(song_id)
    if not lyrics:
        return _error('No lyrics available for this song.', 404)
    song = builders.build_song(music.get_song(song_id))
    item = {**lyrics, 'song': song, 'updated': _updated(lyrics.get('fetched_at'))}
    return feeds.atom_response('api/music/entry.xml.j2', entry_kind='lyrics', item=item)


# --- artists ------------------------------------------------------------

@bp.get('/feeds/api/music/artists/<artist_id>', strict_slashes=False)
def artist_entry(artist_id: str) -> Response:
    artist = music.get_artist(_checked_id(artist_id))
    item = builders.build_artist(artist)
    return feeds.atom_response('api/music/entry.xml.j2', entry_kind='artist', item=item)


_ARTIST_SUBFEED_KINDS = {
    'songs': ('music.song', 'Top songs by {}'),
    'videos': ('music.song', 'Videos by {}'),
    'albums': ('music.album', 'Albums by {}'),
    'singles': ('music.album', 'Singles & EPs by {}'),
    'playlists': ('music.playlist', 'Playlists featuring {}'),
    'related': ('music.artist', 'Artists related to {}'),
}


@bp.get('/feeds/api/music/artists/<artist_id>/<section>', strict_slashes=False)
def artist_subfeed(artist_id: str, section: str) -> Response:
    if section not in _ARTIST_SUBFEED_KINDS:
        abort(404)
    artist_id = _checked_id(artist_id)
    start_index, max_results = _pagination()
    artist, items, has_more = music.get_artist_section(
        artist_id, section, start_index - 1, max_results,
    )
    updated = _updated(artist.get('fetched_at'))
    if section in ('songs', 'videos'):
        entries = _track_entries(items, start_index, updated)
    else:
        entries = [builders.build_item(item, updated=updated) for item in items]

    kind, title = _ARTIST_SUBFEED_KINDS[section]
    return _feed(
        feed_id=f'tag:youtube.com,2008:music:artist:{artist_id}:{section}',
        title=title.format(artist['name']),
        kind=kind,
        entries=entries,
        start_index=start_index,
        max_results=max_results,
        has_more=has_more,
        updated=updated,
        alternate_url=f'{feeds.base_url()}/channel/{artist_id}',
        author={'id': artist_id, 'name': artist['name']},
    )


# --- albums & playlists -------------------------------------------------

@bp.get('/feeds/api/music/albums/<album_id>', strict_slashes=False)
def album_feed(album_id: str) -> Response:
    album_id = _checked_id(album_id)
    start_index, max_results = _pagination()
    album, tracks, has_more = music.get_album(album_id, start_index - 1, max_results)
    updated = _updated(album.get('fetched_at'))
    collection = builders.build_album(album, updated=updated)
    artists = collection['artists']
    return _feed(
        feed_id=f'tag:youtube.com,2008:music:album:{album_id}',
        title=album['title'],
        kind='music.album',
        entries=_track_entries(tracks, start_index, updated),
        start_index=start_index,
        max_results=max_results,
        has_more=has_more,
        updated=updated,
        known_total=album.get('track_count') or 0,
        alternate_url=(
            f'{feeds.base_url()}/playlist?list={album["playlist_id"]}'
            if album.get('playlist_id') else ''
        ),
        collection=collection,
        author=artists[0] if artists else None,
    )


@bp.get('/feeds/api/music/playlists/<playlist_id>', strict_slashes=False)
def playlist_feed(playlist_id: str) -> Response:
    playlist_id = _checked_id(playlist_id).removeprefix('VL')
    start_index, max_results = _pagination()
    playlist, tracks, has_more = music.get_playlist(playlist_id, start_index - 1, max_results)
    updated = _updated(playlist.get('fetched_at'))
    collection = builders.build_playlist(playlist, updated=updated)
    return _feed(
        feed_id=f'tag:youtube.com,2008:music:playlist:{playlist_id}',
        title=playlist['title'],
        kind='music.playlist',
        entries=_track_entries(tracks, start_index, updated),
        start_index=start_index,
        max_results=max_results,
        has_more=has_more,
        updated=updated,
        known_total=playlist.get('track_count') or 0,
        alternate_url=f'{feeds.base_url()}/playlist?list={playlist_id}',
        collection=collection,
        author=collection['author'],
    )


# --- standard feeds -----------------------------------------------------

_CHART_FEED_TITLES = {
    'charts': 'Charts',
    'top_artists': 'Top artists',
}


def _home_feed() -> Response:
    start_index, max_results = _pagination()
    items, has_more, fetched_at = music.get_home(start_index - 1, max_results)
    updated = _updated(fetched_at)
    requested_itags = params.requested_formats()
    return _feed(
        feed_id='tag:youtube.com,2008:music:standardfeed:home',
        title='YouTube Music Home',
        kind='music.item',
        entries=[
            builders.build_item(item, requested_itags=requested_itags, updated=updated)
            for item in items
        ],
        start_index=start_index,
        max_results=max_results,
        has_more=has_more,
        updated=updated,
        alternate_url='https://music.youtube.com/',
    )


@bp.get('/feeds/api/music/standardfeeds/<feed_name>', strict_slashes=False)
@bp.get('/feeds/api/music/standardfeeds/<region>/<feed_name>', strict_slashes=False)
def standard_feed(feed_name: str, region: str | None = None) -> Response:
    feed_name = feed_name.strip().lower().replace('-', '_')
    if feed_name == 'home':
        return _home_feed()
    if feed_name not in _CHART_FEED_TITLES and feed_name not in music.CHART_PLAYLISTS:
        abort(404)

    region_code = music.normalize_region(region)
    if not region_code:
        abort(404)

    start_index, max_results = _pagination()
    feed_id = f'tag:youtube.com,2008:music:standardfeed:{region_code}:{feed_name}'

    if feed_name in music.CHART_PLAYLISTS:
        charts, playlist, tracks, has_more = music.get_chart_playlist(
            region_code, feed_name, start_index - 1, max_results,
        )
        updated = _updated(playlist.get('fetched_at'))
        return _feed(
            feed_id=feed_id,
            title=playlist['title'],
            kind='music.song',
            entries=_track_entries(tracks, start_index, updated),
            start_index=start_index,
            max_results=max_results,
            has_more=has_more,
            updated=updated,
            known_total=playlist.get('track_count') or 0,
            alternate_url=f'{feeds.base_url()}/playlist?list={playlist["id"]}',
            collection=builders.build_playlist(playlist, updated=updated),
            region={'code': region_code, 'name': charts['country']},
        )

    charts = music.get_charts(region_code)
    updated = _updated(charts.get('fetched_at'))
    items = charts['playlists'] if feed_name == 'charts' else charts['artists']
    window = items[start_index - 1:start_index - 1 + max_results]
    country = charts['country'] or region_code
    return _feed(
        feed_id=feed_id,
        title=f'{_CHART_FEED_TITLES[feed_name]}: {country}',
        kind='music.playlist' if feed_name == 'charts' else 'music.artist',
        entries=[builders.build_item(item, updated=updated) for item in window],
        start_index=start_index,
        max_results=max_results,
        has_more=False,
        known_total=len(items),
        updated=updated,
        alternate_url='https://music.youtube.com/charts',
        region={'code': region_code, 'name': charts['country']},
    )
