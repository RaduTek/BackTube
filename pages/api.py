"""Flask routing for the legacy GData v2 (Atom XML) API.

This module is intentionally thin: each handler parses the request, calls the
InnerTube/store helpers, shapes the result through :mod:`helpers.gdata`, and
returns an Atom response. All GData serialization lives in ``helpers/gdata/``.
"""

from datetime import datetime

from flask import Blueprint, Response, abort, redirect, request

from helpers.gdata import builders, feeds, params
from helpers.gdata.identity import GDataIdentity, gdata_identity
from helpers.innertube.channel import (
    CHANNEL_VIDEOS_PAGE_SIZE,
    ChannelPageData,
    ChannelPlaylist,
    get_channel_data,
    get_channel_playlists_page,
    get_channel_videos_page,
    resolve_channel_handle,
)
from helpers.innertube.playlist import (
    PLAYLIST_PAGE_SIZE,
    PlaylistPageData,
    get_playlist_page,
)
from helpers.innertube.search import (
    apply_category_query,
    encode_search_params,
    get_search_results_page,
)
from helpers.innertube.watch import (
    WatchPageData,
    get_watch_comments,
    get_watch_data,
    get_watch_related,
)
from helpers.parsers import (
    datetime_to_iso8601,
    parse_count,
    parse_int,
    parse_published_at,
    timestamp_to_iso8601,
)
from helpers.player import prepare_client_playback
from helpers.rydratings import get_ratings_for_videos
from helpers.standardfeeds import get_standard_feed


bp = Blueprint('api', __name__)

STANDARD_FEED_PAGE_SIZE = 25
STANDARD_FEED_MAX_RESULTS = 100
EVENT_RESULTS = 7


# --- small shared route helpers -------------------------------------------

def _error(message: str, status: int) -> Response:
    return Response(
        message,
        status=status,
        content_type='text/plain; charset=utf-8',
    )


def _identity(channel: dict) -> GDataIdentity:
    return gdata_identity(
        channel_id=channel.get('channel_id', ''),
        channel_handle=channel.get('channel_handle', ''),
        channel_name=channel.get('channel_name', ''),
    )


def _user_ref(data: ChannelPageData) -> str:
    """The ``/feeds/api/users/{ref}`` path segment for a channel (handle or id)."""

    return _identity(data['channel'])['user_ref']


def _channel_updated(data: ChannelPageData) -> str:
    return timestamp_to_iso8601(data['fetched_at'])


def _channel_or_404(user: str) -> ChannelPageData:
    user = (user or '').strip()
    if not user or user.lower() == 'default':
        abort(404)
    try:
        channel_id = resolve_channel_handle(user)
        data = get_channel_data(channel_id)
    except ValueError:
        abort(404)
    if not data.get('channel', {}).get('channel_name'):
        abort(404)
    return data


def _watch_or_404(video_id: str) -> WatchPageData:
    video_id = (video_id or '').strip()
    if not video_id:
        abort(400)
    watch_data = get_watch_data(video_id)
    if not watch_data.get('video', {}).get('title'):
        abort(404)
    return watch_data


def _all_channel_playlists(
    channel_id: str,
) -> tuple[list[ChannelPlaylist], int]:
    first_page = get_channel_playlists_page(channel_id, page_number=1)
    entries = list(first_page['entries'])
    for page_number in range(2, first_page['total_pages'] + 1):
        entries.extend(
            get_channel_playlists_page(
                channel_id,
                page_number=page_number,
            )['entries']
        )
    return entries, first_page['total_entries']


def _playlist_video_window(
    playlist_id: str,
    start_index: int,
    max_results: int,
    requested_itags: list[int] | None,
) -> tuple[list[dict], bool, PlaylistPageData]:
    first_page = get_playlist_page(playlist_id, page_number=1)

    def load(page_number: int) -> tuple[list[dict], bool]:
        try:
            page = (
                first_page
                if page_number == 1
                else get_playlist_page(playlist_id, page_number=page_number)
            )
        except IndexError:
            return [], False
        return (
            [dict(entry) for entry in page['entries']],
            bool(page['continuation_token']),
        )

    raw_entries, has_more = feeds.collect_source_window(
        start_index=start_index,
        max_results=max_results,
        source_page_size=PLAYLIST_PAGE_SIZE,
        loader=load,
    )
    videos = [
        builders.video_from_playlist_entry(entry, requested_itags=requested_itags)
        for entry in raw_entries
    ]
    return videos, has_more, first_page


def _playlist_feed_response(
    *,
    channel_data: ChannelPageData,
    playlist_id: str,
    feed_id: str,
    start_index: int,
    max_results: int,
    requested_itags: list[int] | None,
) -> Response:
    try:
        videos, has_more, playlist_page = _playlist_video_window(
            playlist_id,
            start_index,
            max_results,
            requested_itags,
        )
    except ValueError:
        abort(404)

    owner_id = playlist_page['playlist'].get('owner_channel_id') or ''
    if owner_id and owner_id != channel_data['channel_id']:
        abort(404)

    playlist = builders.build_playlist_metadata(playlist_page, channel_data)
    total_results = feeds.estimate_total(
        start_index,
        len(videos),
        has_more,
        known_total=playlist['video_count'],
    )
    return feeds.video_feed_response(
        feed_id=feed_id,
        title=playlist['title'],
        entries=videos,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=playlist['updated'],
        alternate_url=f'{feeds.base_url()}/playlist?list={playlist_id}',
        next_url=params.next_url(start_index, max_results, total_results),
        author_data=channel_data,
        playlist=playlist,
    )


# --- routes ----------------------------------------------------------------

@bp.get("/feeds/api/videos", strict_slashes=False)
def videos_feed() -> Response:
    search_query = (
        request.args.get('q') or request.args.get('vq') or ''
    ).strip()
    if not search_query:
        return _error('The q query parameter is required.', 400)

    start_index, max_results = params.pagination()
    filters = params.search_filters()
    page_number, page_offset = params.page_from_start_index(start_index)
    requested_itags = params.requested_formats()

    search_results = get_search_results_page(
        apply_category_query(search_query, filters.get('search_category')),
        page_number=page_number,
        search_params=encode_search_params(filters),
    )
    if search_results is None:
        return _error('Unable to retrieve search results.', 502)

    videos = [
        builders.video_from_feed_item(entry, requested_itags=requested_itags)
        for entry in search_results['entries']
        if entry.get('type') == 'video'
    ]
    videos = videos[page_offset:page_offset + max_results]
    total_results = search_results['estimated_results']
    base_url = feeds.base_url()

    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id='tag:youtube.com,2008:videos',
        title=f'YouTube Videos matching: {search_query}',
        kind='video',
        entry_kind='video',
        entries=videos,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=timestamp_to_iso8601(search_results['fetched_at']),
        links=feeds.feed_links(
            self_url=request.url,
            alternate_url=f'{base_url}/results?search_query={search_query}',
            next_url=params.next_url(start_index, max_results, total_results),
        ),
    )


@bp.get("/feeds/api/videos/<video_id>/related", strict_slashes=False)
def video_related_feed(video_id: str) -> Response:
    prepare_client_playback(video_id, params.requested_delivery())
    watch_data = _watch_or_404(video_id)
    start_index, max_results = params.pagination()
    page_number, page_offset = params.page_from_start_index(start_index)
    requested_itags = params.requested_formats()
    related = get_watch_related(video_id, page=page_number)

    related_videos = [
        builders.video_from_feed_item(entry, requested_itags=requested_itags)
        for entry in related.get('related', [])
        if entry.get('type') == 'video'
    ]
    ratings = get_ratings_for_videos(item['id'] for item in related_videos)
    for item in related_videos:
        if ryd := ratings.get(item['id']):
            item['rydratings'] = ryd

    sliced = related_videos[page_offset:page_offset + max_results]
    has_more = (
        bool(related.get('related_token'))
        or page_offset + max_results < len(related_videos)
    )
    total_results = feeds.estimate_total(start_index, len(sliced), has_more)
    if has_more:
        total_results = max(total_results, start_index + max_results)

    source_video = watch_data['video']
    updated = datetime_to_iso8601(
        parse_published_at(source_video.get('published_date') or '')
    ) or timestamp_to_iso8601(datetime.now().timestamp())
    base_url = feeds.base_url()

    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id=f'tag:youtube.com,2008:video:{video_id}:related',
        title=f'YouTube Videos related to: {source_video.get("title") or video_id}',
        kind='video',
        entry_kind='video',
        entries=sliced,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=updated,
        links=feeds.feed_links(
            self_url=request.url,
            alternate_url=f'{base_url}/watch?v={video_id}',
            next_url=params.next_url(start_index, max_results, total_results),
        ),
    )


@bp.get("/feeds/api/videos/<video_id>/comments", strict_slashes=False)
def video_comments_feed(video_id: str) -> Response:
    watch_data = _watch_or_404(video_id)
    start_index, max_results = params.pagination()
    page_number, page_offset = params.page_from_start_index(start_index)
    comments_page = get_watch_comments(video_id, page=page_number)

    comments = [
        builders.build_comment(comment, video_id)
        for comment in comments_page.get('comments', [])
    ]
    sliced = comments[page_offset:page_offset + max_results]
    video = watch_data['video']
    known_total = parse_count(video.get('comments_count_text'), default=0)
    if known_total > 0:
        total_results = known_total
    else:
        has_more = (
            bool(comments_page.get('comments_token'))
            or page_offset + max_results < len(comments)
        )
        total_results = feeds.estimate_total(start_index, len(sliced), has_more)
        if has_more:
            total_results = max(total_results, start_index + max_results)

    updated = datetime_to_iso8601(
        parse_published_at(video.get('published_date') or '')
    ) or timestamp_to_iso8601(datetime.now().timestamp())
    base_url = feeds.base_url()

    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id=f'tag:youtube.com,2008:video:{video_id}:comments',
        title=f'Comments on: {video.get("title") or video_id}',
        kind='comment',
        entry_kind='comment',
        entries=sliced,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=updated,
        links=feeds.feed_links(
            self_url=request.url,
            alternate_url=f'{base_url}/watch?v={video_id}',
            next_url=params.next_url(start_index, max_results, total_results),
        ),
    )


@bp.get("/feeds/api/videos/<video_id>", strict_slashes=False)
def video_entry(video_id: str) -> Response:
    prepare_client_playback(video_id, params.requested_delivery())
    watch_data = _watch_or_404(video_id)
    video = builders.video_from_watch(
        watch_data,
        requested_itags=params.requested_formats(),
        resolve=True,
    )
    return feeds.atom_response(
        'api/video.xml.j2',
        video=video,
        updated=video.get('published') or '',
    )


@bp.get("/feeds/api/standardfeeds/<feed_name>", strict_slashes=False)
@bp.get("/feeds/api/standardfeeds/<region>/<feed_name>", strict_slashes=False)
def standard_feed(feed_name: str, region: str | None = None) -> Response:
    data = get_standard_feed(feed_name, user_agent=request.user_agent.string)
    if data is None:
        abort(404)

    start_index, max_results = params.pagination(
        STANDARD_FEED_PAGE_SIZE,
        STANDARD_FEED_MAX_RESULTS,
    )
    requested_itags = params.requested_formats()
    raw_entries = [
        entry for entry in data['entries'] if entry.get('type') == 'video'
    ]
    entries = [
        builders.video_from_feed_item(entry, requested_itags=requested_itags)
        for entry in raw_entries[start_index - 1:start_index - 1 + max_results]
    ]
    total_results = len(raw_entries)
    base_url = feeds.base_url()
    return feeds.video_feed_response(
        feed_id=f'tag:youtube.com,2008:standardfeed:{region or "US"}:{feed_name}',
        title=data['title'],
        entries=entries,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=timestamp_to_iso8601(data['fetched_at']),
        alternate_url=base_url,
        next_url=params.next_url(start_index, max_results, total_results),
    )


@bp.get("/feeds/api/playlists/<playlist_id>", strict_slashes=False)
def playlist_feed(playlist_id: str) -> Response:
    start_index, max_results = params.pagination()
    requested_itags = params.requested_formats()
    try:
        videos, has_more, playlist_page = _playlist_video_window(
            playlist_id,
            start_index,
            max_results,
            requested_itags,
        )
    except ValueError:
        abort(404)

    base_url = feeds.base_url()
    feed_url = f'{base_url}/feeds/api/playlists/{playlist_id}'
    playlist = builders.build_playlist_metadata(playlist_page, feed_url=feed_url)
    total_results = feeds.estimate_total(
        start_index,
        len(videos),
        has_more,
        known_total=playlist['video_count'],
    )

    return feeds.video_feed_response(
        feed_id=f'tag:youtube.com,2008:playlist:{playlist_id}',
        title=playlist['title'],
        entries=videos,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=playlist['updated'],
        alternate_url=f'{base_url}/playlist?list={playlist_id}',
        next_url=params.next_url(start_index, max_results, total_results),
        author=playlist,
        playlist=playlist,
        feed_kind='playlist',
        extra_links=[
            {
                'rel': 'http://schemas.google.com/g/2005#feed',
                'type': 'application/atom+xml',
                'href': feed_url,
            },
            {
                'rel': 'http://schemas.google.com/g/2005#batch',
                'type': 'application/atom+xml',
                'href': f'{feed_url}/batch',
            },
        ],
    )


@bp.get("/feeds/api/playlists", strict_slashes=False)
@bp.get("/feeds/api/playlists/snippets", strict_slashes=False)
def playlist_snippets_feed() -> Response:
    search_query = (
        request.args.get('q') or request.args.get('vq') or ''
    ).strip()
    if not search_query:
        return _error('The q query parameter is required.', 400)

    start_index, max_results = params.pagination()
    page_number, page_offset = params.page_from_start_index(start_index)

    search_results = get_search_results_page(
        search_query,
        page_number=page_number,
        search_params=encode_search_params({'search_type': 'search_playlists'}),
    )
    if search_results is None:
        return _error('Unable to retrieve search results.', 502)

    updated = timestamp_to_iso8601(search_results['fetched_at'])
    playlists = [
        builders.playlist_from_feed_item(entry, updated=updated)
        for entry in search_results['entries']
        if entry.get('type') == 'playlist'
    ]
    playlists = playlists[page_offset:page_offset + max_results]
    total_results = search_results['estimated_results']
    base_url = feeds.base_url()

    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id='tag:youtube.com,2008:playlists',
        title=f'YouTube Playlists matching query: {search_query}',
        kind='playlistLink',
        entry_kind='playlist',
        entries=playlists,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=updated,
        links=feeds.feed_links(
            self_url=request.url,
            next_url=params.next_url(start_index, max_results, total_results),
        ),
    )


@bp.get("/feeds/api/channels", strict_slashes=False)
def channels_feed() -> Response:
    search_query = (
        request.args.get('q') or request.args.get('vq') or ''
    ).strip()
    if not search_query:
        abort(404)

    start_index, max_results = params.pagination()
    page_number, page_offset = params.page_from_start_index(start_index)

    search_results = get_search_results_page(
        search_query,
        page_number=page_number,
        search_params=encode_search_params({'search_type': 'search_users'}),
    )
    if search_results is None:
        return _error('Unable to retrieve search results.', 502)

    updated = timestamp_to_iso8601(search_results['fetched_at'])
    channels = [
        builders.channel_from_feed_item(entry, updated=updated)
        for entry in search_results['entries']
        if entry.get('type') == 'channel'
    ]
    channels = channels[page_offset:page_offset + max_results]
    total_results = search_results['estimated_results']
    base_url = feeds.base_url()

    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id='tag:youtube.com,2008:channels',
        title=f'YouTube Channels matching: {search_query}',
        kind='channel',
        entry_kind='channel',
        entries=channels,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=updated,
        links=feeds.feed_links(
            self_url=request.url,
            alternate_url=f'{base_url}/results?search_query={search_query}',
            next_url=params.next_url(start_index, max_results, total_results),
        ),
    )


@bp.get("/feeds/api/users/<user>", strict_slashes=False)
@bp.get("/feeds/api/channels/<user>", strict_slashes=False)
def user_profile_entry(user: str) -> Response:
    if '/channels/' in request.path and request.args.get('q') is not None:
        abort(404)
    data = _channel_or_404(user)
    return feeds.atom_response('api/user.xml.j2', user=builders.build_user(data))


@bp.get("/feeds/api/users/<user>/uploads", strict_slashes=False)
def user_uploads_feed(user: str) -> Response:
    data = _channel_or_404(user)
    channel = data['channel']
    start_index, max_results = params.pagination()
    requested_itags = params.requested_formats()
    sort = params.uploads_sort()

    def load(page_number: int) -> tuple[list[dict], bool]:
        page = get_channel_videos_page(
            data['channel_id'],
            sort=sort,
            page_number=page_number,
        )
        return (
            [dict(entry) for entry in page['entries']],
            bool(page['continuation_token']),
        )

    raw_entries, has_more = feeds.collect_source_window(
        start_index=start_index,
        max_results=max_results,
        source_page_size=CHANNEL_VIDEOS_PAGE_SIZE,
        loader=load,
    )
    # Channel-page items often carry no channel identity (an empty
    # <author><name/> breaks strict legacy parsers); every upload belongs to
    # this channel, so fill any gaps from the channel itself.
    for entry in raw_entries:
        for key in ('channel_id', 'channel_handle', 'channel_name'):
            if not entry.get(key):
                entry[key] = channel.get(key, '')
    entries = [
        builders.video_from_feed_item(entry, requested_itags=requested_itags)
        for entry in raw_entries
        if entry.get('type') == 'video'
    ]
    total_results = feeds.estimate_total(
        start_index,
        len(entries),
        has_more,
        known_total=parse_count(channel.get('video_count'), default=0),
    )

    base_url = feeds.base_url()
    return feeds.video_feed_response(
        feed_id=f'tag:youtube.com,2008:user:{data["channel_id"]}:uploads',
        title=f'Uploads by {channel["channel_name"]}',
        entries=entries,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=_channel_updated(data),
        alternate_url=f'{base_url}{channel["channel_url"]}/videos',
        next_url=params.next_url(start_index, max_results, total_results),
        author_data=data,
    )


@bp.get("/feeds/api/users/<user>/playlists", strict_slashes=False)
def user_playlists_feed(user: str) -> Response:
    data = _channel_or_404(user)
    channel = data['channel']
    start_index, max_results = params.pagination()
    playlists, total_results = _all_channel_playlists(data['channel_id'])
    entries = [
        builders.build_playlist(playlist, data)
        for playlist in playlists[start_index - 1:start_index - 1 + max_results]
    ]

    base_url = feeds.base_url()
    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id=f'tag:youtube.com,2008:user:{data["channel_id"]}:playlists',
        title=f'Playlists by {channel["channel_name"]}',
        kind='playlistLink',
        entry_kind='playlist',
        entries=entries,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=_channel_updated(data),
        links=feeds.feed_links(
            self_url=request.url,
            alternate_url=f'{base_url}{channel["channel_url"]}/videos?view=pl',
            next_url=params.next_url(start_index, max_results, total_results),
        ),
        **feeds.author_context(author_data=data),
    )


@bp.get("/feeds/api/users/<user>/playlists/<playlist_id>", strict_slashes=False)
def user_playlist_feed(user: str, playlist_id: str) -> Response:
    data = _channel_or_404(user)
    start_index, max_results = params.pagination()
    return _playlist_feed_response(
        channel_data=data,
        playlist_id=playlist_id,
        feed_id=f'tag:youtube.com,2008:user:{data["channel_id"]}:playlist:{playlist_id}',
        start_index=start_index,
        max_results=max_results,
        requested_itags=params.requested_formats(),
    )


@bp.get("/feeds/api/users/<user>/favorites", strict_slashes=False)
def user_favorites_feed(user: str) -> Response:
    data = _channel_or_404(user)
    start_index, max_results = params.pagination()
    playlists, _ = _all_channel_playlists(data['channel_id'])
    favorites = next(
        (
            playlist
            for playlist in playlists
            if playlist.get('title', '').strip().casefold() == 'favorites'
        ),
        None,
    )
    base_url = feeds.base_url()
    feed_id = f'tag:youtube.com,2008:user:{data["channel_id"]}:favorites'
    if favorites:
        return _playlist_feed_response(
            channel_data=data,
            playlist_id=favorites['id'],
            feed_id=feed_id,
            start_index=start_index,
            max_results=max_results,
            requested_itags=params.requested_formats(),
        )

    return feeds.video_feed_response(
        feed_id=feed_id,
        title=f'Favorite videos of {data["channel"]["channel_name"]}',
        entries=[],
        total_results=0,
        start_index=start_index,
        max_results=max_results,
        updated=_channel_updated(data),
        alternate_url=f'{base_url}{data["channel"]["channel_url"]}',
        author_data=data,
    )


@bp.get("/feeds/api/users/<user>/recommendations", strict_slashes=False)
@bp.get("/feeds/api/users/<user>/newsubscriptionvideos", strict_slashes=False)
def user_featured_fallback(user: str) -> Response:
    url = '/feeds/api/standardfeeds/recently_featured'
    if query := request.query_string.decode('latin-1'):
        url += f'?{query}'
    return redirect(url, code=302)


@bp.get("/feeds/api/events", strict_slashes=False)
def user_events_feed() -> Response:
    author = (request.args.get('author') or '').strip()
    if not author:
        return _error('The author query parameter is required.', 400)

    data = _channel_or_404(author)
    channel = data['channel']
    requested_itags = params.requested_formats()
    start_index = parse_int(request.args.get('start-index'), 1, minimum=1)
    requested_max = parse_int(
        request.args.get('max-results'),
        EVENT_RESULTS,
        minimum=1,
        maximum=EVENT_RESULTS,
    )
    max_results = min(requested_max, max(0, EVENT_RESULTS - start_index + 1))

    raw_entries: list[dict] = []
    has_more = False
    if max_results:
        def load(page_number: int) -> tuple[list[dict], bool]:
            page = get_channel_videos_page(
                data['channel_id'],
                sort='dd',
                page_number=page_number,
            )
            return (
                [dict(entry) for entry in page['entries']],
                bool(page['continuation_token']),
            )

        raw_entries, has_more = feeds.collect_source_window(
            start_index=start_index,
            max_results=max_results,
            source_page_size=CHANNEL_VIDEOS_PAGE_SIZE,
            loader=load,
        )

    identity = _identity(channel)
    events = [
        builders.build_event(
            builders.video_from_feed_item(entry, requested_itags=requested_itags),
            identity=identity,
            title=f'{identity["username"]} uploaded a video: {entry.get("title")}',
            updated=(
                datetime_to_iso8601(
                    parse_published_at(entry.get('published_text') or '')
                ) or _channel_updated(data)
            ),
        )
        for entry in raw_entries
        if entry.get('type') == 'video'
    ]
    known_total = parse_count(channel.get('video_count'), default=0)
    total_results = min(
        EVENT_RESULTS,
        known_total or feeds.estimate_total(start_index, len(events), has_more),
    )
    base_url = feeds.base_url()
    return feeds.atom_response(
        'api/feed.xml.j2',
        feed_id='tag:youtube.com,2008:events',
        title=f'Activity for {channel["channel_name"]}',
        kind='userEvent',
        entry_kind='event',
        entries=events,
        total_results=total_results,
        start_index=start_index,
        max_results=max_results,
        updated=_channel_updated(data),
        links=feeds.feed_links(
            self_url=request.url,
            next_url=(
                params.next_url(start_index, max_results, total_results)
                if max_results
                else ''
            ),
        ),
        **feeds.author_context(author_data=data),
    )
