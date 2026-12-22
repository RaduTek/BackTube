"""The channel page used until YouTube's 2012 redesign.

One page holds the whole channel: a "navigator" with a player, tabs (All, Uploads,
Playlists), a player view and a grid view, and boxes with the profile below it.
``playnav.js`` moves around in it by fetching fragments from ``/profile_ajax``. Every
link also works without the script, as the same state fits in the page's URL.

The navigator's templates (``templates/_playnav``) are shared by the layouts of the
time. A layout supplies ``channel/featured`` and the macros the fragments use.
"""

from typing import TypedDict
from urllib.parse import urlencode

from flask import render_template, request
from werkzeug.exceptions import BadRequest, HTTPException, NotFound

from config import config
from helpers import flash, links, player
from helpers.flags import get_flag
from helpers.innertube import FeedItem
from helpers.innertube.channel import (
    CHANNEL_VIDEOS_PAGE_SIZE,
    ChannelPageData,
    ChannelPlaylist,
    get_channel_data,
    get_channel_playlists_page,
    get_channel_videos_page,
    search_channel_videos,
)
from helpers.innertube.playlist import get_playlist_page
from helpers.innertube.watch import get_watch_comments, get_watch_data
from helpers.parsers import parse_count, parse_int
from logger import logger

from . import get_preferred_template


# Layouts from before the redesign
LAYOUTS = {'2009', '2010', '2011'}

VIEWS = ('play', 'grid')
# "user" is one of the channel's playlists, opened; it belongs to the Playlists tab
TABS = ('all', 'uploads', 'playlists', 'user')
SORTS = {
    'uploads': ('dd', 'da', 'p'),
    'playlists': ('pn', 'lad'),
}
# Items of each kind on the All tab
ALL_VIDEOS = 10
ALL_PLAYLISTS = 5


class ListState(TypedDict):
    """What the navigator shows. Also the query parameters of its links."""

    view: str
    tab: str
    list: str
    sort: str
    query: str
    page: int


class NavigatorList(TypedDict):
    title: str
    description: str
    videos: list[FeedItem]
    playlists: list[ChannelPlaylist]
    has_more: bool


def is_used() -> bool:
    return get_flag('preferred_version') in LAYOUTS


def _read_state(videos_page: bool = False) -> ListState:
    """The state in the request's URL, with invalid values replaced by defaults.

    ``videos_page`` is for ``/videos``, whose ``view`` parameter names a tab: it is
    the grid view here.
    """

    args = request.args
    if videos_page:
        view = 'grid'
        tab = 'playlists' if args.get('view') in {'pl', '1'} else 'uploads'
    else:
        view = args.get('view', '')
        tab = args.get('tab', '')

    playlist_id = args.get('list', '').strip()
    if tab not in TABS or (tab == 'user' and not playlist_id):
        tab = 'all'
    sorts = SORTS.get(tab, ('',))
    sort = args.get('sort', '')
    return ListState(
        view=view if view in VIEWS else 'play',
        tab=tab,
        list=playlist_id if tab == 'user' else '',
        sort=sort if sort in sorts else sorts[0],
        query=args.get('query', '').strip() if tab == 'uploads' else '',
        page=parse_int(args.get('page'), 1, minimum=1),
    )


def _playlist_video(entry: dict) -> FeedItem:
    return FeedItem(
        type='video',
        id=entry['video_id'],
        title=entry['title'],
        url=entry['url'],
        thumbnail_url=entry['thumbnail_url'],
        length_text=entry['length_text'],
        viewcount_text=entry['viewcount_text'],
        channel_name=entry['channel_name'],
        channel_url=entry['channel_url'],
    )


def _load_list(data: ChannelPageData, state: ListState) -> NavigatorList:
    channel_id, page = data['channel_id'], state['page']
    result = NavigatorList(title='', description='', videos=[], playlists=[], has_more=False)

    if state['tab'] == 'user':
        try:
            playlist_page = get_playlist_page(state['list'], page)
        except ValueError:
            raise NotFound('Playlist not found')
        result['title'] = playlist_page['playlist']['title']
        result['description'] = playlist_page['playlist']['description']
        result['videos'] = [_playlist_video(entry) for entry in playlist_page['entries']]
        result['has_more'] = bool(playlist_page['continuation_token'])
        return result

    if state['query']:
        result['videos'] = search_channel_videos(channel_id, state['query'], page)
        result['has_more'] = len(result['videos']) == CHANNEL_VIDEOS_PAGE_SIZE
        return result

    if state['tab'] in ('all', 'uploads'):
        result['videos'] = get_channel_videos_page(
            channel_id,
            sort=state['sort'] or 'dd',  # type: ignore
            page_number=page,
            # Starting over on a later page would shift the videos already listed
            ttl_minutes=config.store_ttl_minutes if page == 1 else None,
        )['entries']
        result['has_more'] = len(result['videos']) == CHANNEL_VIDEOS_PAGE_SIZE

    if state['tab'] in ('all', 'playlists'):
        try:
            playlists_page = get_channel_playlists_page(
                channel_id,
                sort=state['sort'] or 'pn',  # type: ignore
                page_number=page,
            )
        except IndexError:
            raise NotFound('Channel playlists page not found')
        result['playlists'] = playlists_page['entries']
        result['has_more'] = page < playlists_page['total_pages']

    if state['tab'] == 'all':
        result['videos'] = result['videos'][:ALL_VIDEOS]
        result['playlists'] = result['playlists'][:ALL_PLAYLISTS]
        result['has_more'] = False
    return result


def _list_context(data: ChannelPageData, base_url: str, state: ListState) -> dict:
    """Template variables of the navigator and its fragments."""

    def list_url(**changes) -> str:
        """URL of the page in another state. Starts from the current view only."""

        params = {'view': state['view'], 'tab': 'all', **changes}
        defaults = {'view': 'play', 'tab': 'all', 'page': 1}
        query = {
            key: value for key, value in params.items()
            if value and value != defaults.get(key)
        }
        return f'{base_url}?{urlencode(query)}' if query else base_url

    return {
        'layout': get_flag('preferred_version'),
        'channel': data['channel'],
        'base_url': base_url,
        'state': state,
        'list_url': list_url,
    }


def header_context(data: ChannelPageData, base_url: str) -> dict:
    """Template variables for the navigator's header alone, with nothing selected."""

    return _list_context(data, base_url, ListState(view='', tab='', list='', sort='', query='', page=1))


def _player_data(video_id: str, autoplay: bool) -> dict | None:
    """The player's configuration, or ``None`` if the video can't be played."""

    try:
        return player.get_player_data(
            video_id,
            autoplay=autoplay,
            player_args={'el': 'profilepage'},
            use_flash=flash.wants_flash(),
        )
    except Exception:
        logger.exception('Could not load the channel page player for %s', video_id)
        return None


def _featured_video(data: ChannelPageData, videos: list[FeedItem]) -> FeedItem | None:
    """The channel's trailer, or else its latest upload."""

    for feed_type in ('featured_video', 'videos'):
        for feed in data['feeds']:
            if feed['feed_type'] == feed_type:
                for item in feed['items']:
                    if item['type'] == 'video':
                        return item
    return videos[0] if videos else None


def _ajax_url(channel_id: str) -> str:
    params = {'action_ajax': 1, 'user': channel_id}
    if requested_player := request.args.get('player'):
        params['player'] = requested_player
    return '/profile_ajax?' + urlencode(params)


def channel_page(data: ChannelPageData, common_context: dict, videos_page: bool = False):
    state = _read_state(videos_page)
    items = _load_list(data, state)
    featured_video = _featured_video(data, items['videos'])

    return render_template(
        get_preferred_template('channel/featured'),
        **{**common_context, **_list_context(data, common_context['base_url'], state)},
        items=items,
        videos_feed=next((f for f in data['feeds'] if f['feed_type'] == 'videos'), None),
        featured_video=featured_video,
        player_css_url=player.PLAYER_ASSETS['css'],
        ajax_url=_ajax_url(data['channel_id']),
    )


def _info_panel(video_id: str) -> str:
    video = get_watch_data(video_id)['video']
    return render_template('_playnav/info.html.j2', layout=get_flag('preferred_version'), video={
        'id': video_id,
        'title': video['title'],
        'url': links.video_url(video_id),
        'description': video['description'],
        'view_count': parse_count(video['view_count']),
        'published_text': video['published_date'],
        'channel_name': video['channel_name'],
        'channel_url': video['channel_url'],
    })


def _comments_panel(video_id: str) -> str:
    return render_template(
        '_playnav/comments.html.j2',
        layout=get_flag('preferred_version'),
        video_id=video_id,
        comments=get_watch_comments(video_id)['comments'],
    )


def profile_ajax():
    """Fragments for ``playnav.js``. The method names are those of the original script."""

    if not is_used():
        raise BadRequest('This layout has no channel navigator.')

    method = request.args.get('box_method', '')
    if method in ('load_playlist', 'load_playlist_page'):
        try:
            data = get_channel_data(request.args.get('user', ''))
        except Exception:
            logger.exception('Could not load the channel for %s', method)
            raise NotFound('Channel not found')
        base_url = links.user_url(data['channel']['channel_handle']) or links.channel_url(data['channel_id'])
        state = _read_state()
        template = 'list' if method == 'load_playlist' else 'page'
        return render_template(
            f'_playnav/{template}.html.j2',
            **_list_context(data, base_url, state),
            items=_load_list(data, state),
        )

    video_id = request.args.get('video_id', '')
    if not video_id:
        raise BadRequest('Invalid request')
    if method == 'load_popup_info':
        return _info_panel(video_id)
    if method == 'load_popup_comments':
        return _comments_panel(video_id)
    if method == 'get_video_metadata_ajax':
        try:
            get_watch_data(video_id)  # raises for videos that can't be watched
        except HTTPException as error:
            return {'error': error.description}
        return {'player': _player_data(video_id, autoplay=request.args.get('autoplay') == '1')}
    raise BadRequest('Invalid request')
