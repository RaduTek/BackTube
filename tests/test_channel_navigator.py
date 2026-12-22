"""The channel navigator of the layouts before 2012. No network, no database."""

from unittest import mock

import pytest
from werkzeug.exceptions import NotFound

from app import app
from helpers.innertube import channel as innertube_channel
from helpers.innertube.watch import VideoUnavailableError
from pages import channel, channel_navigator


def _videos(count, start=0):
    return [
        {
            'type': 'video', 'id': f'video{i:06}', 'title': f'Video <{i}>', 'url': f'/watch?v=video{i:06}',
            'thumbnail_url': '', 'length_text': '1:00', 'viewcount_text': '1,234',
            'channel_name': 'Someone', 'channel_url': '/user/someone',
        }
        for i in range(start, start + count)
    ]


def _playlists(count):
    return [
        {
            'id': f'PL{i}', 'title': f'Playlist {i}', 'url': f'/playlist?list=PL{i}', 'play_all_url': '',
            'description': '', 'video_count': '3 videos', 'thumbnail_urls': [],
        }
        for i in range(count)
    ]


DATA = {
    'channel_id': 'UCx',
    'channel': {
        'channel_id': 'UCx', 'channel_name': 'Test', 'channel_handle': 'test', 'thumbnail_url': '',
        'video_count': '45 videos', 'links': [], 'description': '',
        'view_count': '1,000 views', 'subscriber_count': '10 subscribers', 'join_date': 'Joined Jan 1, 2010',
        'country': '',
    },
    'feeds': [{'feed_type': 'videos', 'title': 'Videos', 'items': _videos(3)}],
}


@pytest.fixture(autouse=True)
def data():
    def videos_page(channel_id, sort='dd', page_number=1, ttl_minutes=None):
        return {'entries': _videos(30 if page_number == 1 else 15, start=30 * (page_number - 1))}

    def playlists_page(channel_id, sort='pn', page_number=1):
        if page_number > 2:
            raise IndexError
        return {'entries': _playlists(10), 'total_pages': 2}

    with (
        mock.patch.object(channel, 'get_channel_data', return_value=DATA),
        mock.patch.object(channel_navigator, 'get_channel_data', return_value=DATA),
        mock.patch.object(channel_navigator, 'get_channel_videos_page', side_effect=videos_page) as videos,
        mock.patch.object(channel_navigator, 'get_channel_playlists_page', side_effect=playlists_page),
        mock.patch.object(channel_navigator, 'search_channel_videos', return_value=_videos(2)) as search,
    ):
        yield mock.Mock(videos=videos, search=search)


def _get(path, layout='2011'):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(path)


def _ajax(method, **params):
    query = {'action_ajax': 1, 'user': 'UCx', 'box_method': method, **params}
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', '2011')
    return client.get('/profile_ajax', query_string=query)


@pytest.mark.parametrize('layout', ['2009', '2010', '2011'])
def test_page_opens_on_all_tab(layout):
    html = _get('/channel/UCx', layout).get_data(as_text=True)
    assert html.count('class="playnav-item playnav-video"') == channel_navigator.ALL_VIDEOS
    assert html.count('class="playnav-item playnav-playlist"') == channel_navigator.ALL_PLAYLISTS
    assert 'Uploads (45)' in html
    assert 'videoId: "video000000"' in html
    assert 'Video &lt;0&gt;' in html and 'Video <0>' not in html


@pytest.mark.parametrize(('query', 'kind'), [('', 'video'), ('?view=pl', 'playlist')])
def test_old_videos_urls_open_the_grid(query, kind):
    html = _get('/channel/UCx/videos' + query).get_data(as_text=True)
    assert '<div id="playnav-gridview" class="playnav-show">' in html
    assert f'class="playnav-item playnav-{kind}"' in html


def test_uploads_page_through_to_the_end(data):
    first = _ajax('load_playlist', tab='uploads', view='play').get_data(as_text=True)
    assert 'data-page="2"' in first and '1,234 views' in first
    second = _ajax('load_playlist_page', tab='uploads', view='play', page=2).get_data(as_text=True)
    assert second.count('class="playnav-item playnav-video"') == 15
    assert 'playnav-load-more' not in second and 'search-box' not in second
    # Only the first page may start the stored list over
    assert data.videos.call_args_list[0].kwargs['ttl_minutes'] is not None
    assert data.videos.call_args_list[1].kwargs['ttl_minutes'] is None


def test_sort_and_search(data):
    _ajax('load_playlist', tab='uploads', sort='p')
    assert data.videos.call_args.kwargs['sort'] == 'p'
    _ajax('load_playlist', tab='uploads', sort='bogus')
    assert data.videos.call_args.kwargs['sort'] == 'dd'
    html = _ajax('load_playlist', tab='uploads', query='"a" b').get_data(as_text=True)
    assert data.search.call_args.args == ('UCx', '"a" b', 1)
    assert 'value="&#34;a&#34; b"' in html


def test_playlist_opens_in_the_navigator():
    page = {
        'playlist': {'title': 'Mix', 'description': 'About'}, 'continuation_token': '',
        'entries': [{**video, 'video_id': video['id']} for video in _videos(2)],
    }
    with mock.patch.object(channel_navigator, 'get_playlist_page', return_value=page):
        html = _ajax('load_playlist', tab='user', list='PL1').get_data(as_text=True)
    assert 'Back to Playlists' in html and 'href="/playlist?list=PL1">Mix</a>' in html
    assert html.count('class="playnav-item playnav-video"') == 2


def test_playlists_past_the_end():
    assert _ajax('load_playlist_page', tab='playlists', page=3).status_code == 404


def test_player_errors_are_reported():
    error = VideoUnavailableError('video000000', 'ERROR', '', 'This video is private.', 403)
    with mock.patch.object(channel_navigator, 'get_watch_data', side_effect=error):
        assert _ajax('get_video_metadata_ajax', video_id='video000000').json == {'error': 'This video is private.'}
    with (
        mock.patch.object(channel_navigator, 'get_watch_data'),
        mock.patch.object(channel_navigator.player, 'get_player_data', side_effect=RuntimeError),
    ):
        assert _ajax('get_video_metadata_ajax', video_id='video000000').json == {'player': None}


def test_bad_requests():
    assert _ajax('nope', video_id='x').status_code == 400
    assert _ajax('load_popup_info').status_code == 400
    assert _get('/profile_ajax?box_method=load_playlist&user=UCx', layout='2012').status_code == 400
    with mock.patch.object(channel_navigator, 'get_channel_data', side_effect=NotFound):
        assert _ajax('load_playlist').status_code == 404


def test_2012_layout_does_not_use_the_navigator():
    with mock.patch.object(channel_navigator, 'channel_page') as page:
        _get('/channel/UCx', layout='2012')
    page.assert_not_called()


def test_search_response_parsing():
    def section(video_id):
        return {'itemSectionRenderer': {'contents': [{'videoRenderer': {'videoId': video_id, 'title': {'simpleText': 'T'}}}]}}

    more = {'continuationItemRenderer': {'continuationEndpoint': {'continuationCommand': {'token': 'next'}}}}
    first = {'contents': {'twoColumnBrowseResultsRenderer': {'tabs': [
        {'tabRenderer': {}},
        {'expandableTabRenderer': {'content': {'sectionListRenderer': {'contents': [section('aaaaaaaaaaa'), more]}}}},
    ]}}}
    later = {'onResponseReceivedActions': [{'appendContinuationItemsAction': {'continuationItems': [section('bbbbbbbbbbb')]}}]}

    entries, token = innertube_channel._parse_channel_search(first)
    assert ([entry['id'] for entry in entries], token) == (['aaaaaaaaaaa'], 'next')
    entries, token = innertube_channel._parse_channel_search(later)
    assert ([entry['id'] for entry in entries], token) == (['bbbbbbbbbbb'], '')
