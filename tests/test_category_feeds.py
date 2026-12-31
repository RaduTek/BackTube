"""The categories' videos (helpers/categoryfeeds.py), their pages and API feeds. No network, no database."""

import re
from datetime import datetime, timedelta, timezone
from unittest import mock

import pytest

from app import app
from helpers import categoryfeeds, frontpage
from helpers.categoryfeeds import year_videos as real_year_videos  # conftest replaces it in the module
from helpers.frontpage import search
from helpers.homepage import CATEGORY_DISPLAY_NAMES
from helpers.store import frontpage as frontpage_store
from pages import home

NOW = datetime(2026, 6, 15, 12, 30, tzinfo=timezone.utc)


def _video(video_id, category='Comedy', views=1000):
    return {
        'type': 'video', 'id': video_id, 'title': f'Title {video_id}', 'url': f'/watch?v={video_id}',
        'thumbnail_url': '', 'length_text': '3:20', 'view_count': views, 'channel_name': 'Someone',
        'channel_id': 'UCsomeone', 'channel_url': '/user/someone', 'description': '', 'category_name': category,
    }


def _ids(videos):
    return [video['id'] for video in videos]


def _get(url, layout):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(url)


def test_every_category_has_year_terms():
    assert set(CATEGORY_DISPLAY_NAMES.values()) == set(search.YEAR_TERMS)


def test_find_year_videos_stays_within_the_year():
    def fetch(query, search_params=None):
        return {'entries': [
            {**_video(f'{query[:3]}{n}'), 'viewcount_text': '5 views', 'channel_id': f'UC{query[:3]}'} for n in range(4)
        ]}

    with mock.patch.object(search, 'get_search_results_innertube', side_effect=fetch) as get_results:
        videos = search.find_year_videos(2009, 'Comedy')
    assert [call.args[0] for call in get_results.call_args_list] == [
        f'{term} after:2009-01-01 before:2010-01-01' for term in search.YEAR_TERMS['Comedy']
    ]
    assert _ids(videos) == ['ske0', 'ske1', 'sta0', 'sta1']  # two per channel


def test_category_starts_with_the_week(frontpage_pool, year_videos):
    frontpage_pool.return_value = [_video(f'week{n}') for n in range(5)] + [_video('song', 'Music')]
    year_videos.return_value = [_video('week0')] + [_video(f'year{n}') for n in range(30)]

    videos = _ids(categoryfeeds.get_category_videos('comedy', 2012, 20, NOW))
    assert len(videos) == len(set(videos)) == 20
    assert set(videos[:5]) == {f'week{n}' for n in range(5)}
    assert 'song' not in videos
    assert videos == _ids(categoryfeeds.get_category_videos('comedy', 2012, 20, NOW))
    assert videos != _ids(categoryfeeds.get_category_videos('comedy', 2012, 20, NOW + timedelta(hours=1)))


def test_trending_and_popular_mix_categories_by_views(frontpage_pool, year_videos):
    frontpage_pool.return_value = [_video(f'song{n}', 'Music', 9000 + n) for n in range(10)] + [_video('joke')]
    trending = _ids(categoryfeeds.get_category_videos('trending', 2012, 20, NOW))
    assert trending == ['song9', 'song8', 'song7', 'song6', 'joke']

    year_videos.side_effect = lambda year, slug, fetch: [_video(slug, CATEGORY_DISPLAY_NAMES[slug])]
    assert set(_ids(categoryfeeds.get_category_videos('popular', 2012, 20, NOW))) == set(CATEGORY_DISPLAY_NAMES)
    fetched = {call.args[1] for call in year_videos.call_args_list if call.kwargs['fetch']}
    assert fetched == set(categoryfeeds.POPULAR_CATEGORIES)


@pytest.mark.parametrize('found, saved', [([_video('a')], 'save_ok'), ([], 'save_error'), (OSError('403'), 'save_error')])
def test_year_videos_are_stored(found, saved):
    with mock.patch.object(search, 'find_year_videos', side_effect=[found]), \
         mock.patch.object(frontpage_store, 'get', return_value=None), \
         mock.patch.object(frontpage_store, 'try_claim', return_value=True), \
         mock.patch.object(frontpage_store, 'save_ok') as save_ok, \
         mock.patch.object(frontpage_store, 'save_error') as save_error:
        real_year_videos(2012, 'comedy')
    calls = {'save_ok': save_ok, 'save_error': save_error}
    assert [name for name, call in calls.items() if call.called] == [saved]
    assert calls[saved].call_args.args[0] == '2012:comedy'


def test_unfetched_year_videos_do_not_search():
    with mock.patch.object(frontpage, 'ensure_snapshot') as ensure, \
         mock.patch.object(frontpage_store, 'get', return_value=None):
        assert real_year_videos(2012, 'comedy', fetch=False) == []
    ensure.assert_not_called()


def test_2012_guide(year_videos):
    year_videos.return_value = [_video('goal', 'Sports')]
    html = _get('/', '2012').get_data(as_text=True)
    assert all(f'system-icon system {slug}"' in html for slug in CATEGORY_DISPLAY_NAMES)
    data = _get('/guide_ajax?action_load_system_feed=1&feed_name=sports', '2012').get_json()
    assert 'Title goal' in data['feed_html']


def test_2013_guide_and_feed(year_videos):
    html = _get('/', '2013').get_data(as_text=True)
    assert 'href="/feed/sports"' in html
    icons = re.findall(r'src="(/site_assets/2013/guide/[^"]+)"', html)
    assert len(icons) == 8  # YouTube has the others
    assert all(_get(icon, '2013').status_code == 200 for icon in icons)
    year_videos.assert_not_called()  # the guide is on every page

    year_videos.return_value = [_video('match', 'Sports')]
    assert 'Title match' in _get('/feed/sports', '2013').get_data(as_text=True)


def test_categories_fall_back_to_the_built_in_list():
    html = _get('/feed/music', '2013').get_data(as_text=True)
    assert html.count('/watch?v=') > 1
    assert _get('/feed/sports', '2013').status_code == 200  # has no built-in videos


def test_api_category_feed(year_videos):
    year_videos.return_value = [_video('few', 'Music', 5), _video('many', 'Music', 50)]
    body = _get('/feeds/api/standardfeeds/most_viewed_Music', '2012').get_data(as_text=True)
    assert 0 < body.index('Title many') < body.index('Title few')
    assert year_videos.call_args.args == (2012, 'music')


def test_api_category_without_searches():
    response = _get('/feeds/api/standardfeeds/most_viewed_Autos', '2012')
    assert response.status_code == 200


@pytest.mark.parametrize('week, year', [(0, 0), (0, 3), (3, 30), (15, 30), (15, 0)])
def test_2013_feed_shows_every_video_once(week, year, frontpage_pool, year_videos):
    frontpage_pool.return_value = [_video(f'week{n:02}', 'Sports') for n in range(week)]
    year_videos.return_value = [_video(f'year{n:02}', 'Sports') for n in range(year)]
    html = _get('/feed/sports', '2013').get_data(as_text=True)
    assert html.count('lohp-video-link') == min(week + year, home.FEED_SIZE)
    assert html.count('title="Title ') == len(set(re.findall(r'title="Title (\w+)"', html)))
    if week > 4:
        assert 'This Week' in html
    if year > 4:
        assert 'This Year' in html


def test_2012_sidebar_thumbnails_are_cropped(frontpage_pool):
    # The stylesheet in use doesn't have the yt-thumb-* classes of later in 2012.
    frontpage_pool.return_value = [_video(f'v{n:02}') for n in range(30)]
    html = _get('/', '2012').get_data(as_text=True)
    sidebar = html[html.index('id="video-sidebar"'):html.index('id="feed"')]
    assert sidebar.count('ux-thumb-110') == sidebar.count('class="clip-inner"') == 5
    assert 'yt-thumb-' not in sidebar
