"""Tests for the hourly historical front page (helpers/frontpage).

No network or database: archive.org, YouTube, the Mongo snapshot store and the
fallback playlist are stubbed. The HTML fixtures are trimmed from real 2012 captures.
"""

from dataclasses import replace
from datetime import datetime, timedelta, timezone
from unittest import mock

import pytest

import helpers.frontpage as frontpage
from app import app
from helpers.frontpage import search_pool, stored_pool  # conftest replaces them in the module
from helpers.frontpage import parse, search, wayback
from helpers.store import base as store_base
from helpers.store import frontpage as frontpage_store


CAPTURE = datetime(2012, 6, 15, 12, 0, 0)


@pytest.fixture(autouse=True)
def scrape_and_playlist():
    """Most tests cover the archived pages and the playlist, which are off by default."""

    enabled = replace(frontpage.config, frontpage_scrape=True, frontpage_playlist='PLtest')
    with mock.patch.object(frontpage, 'config', enabled):
        yield

GUIDE_HTML = """
<html><body>
<div id="video-sidebar">
  <h3 class="sidebar-module-header">Spotlight</h3>
  <h2>Tokyo Cat Cafes</h2>
  <p class="sidebar-module-description">Hello kitty!</p>
  <ul>
    <li class="video-list-item">
      <a class="video-list-item-link" href="/watch?v=qUOb29LumjQ&amp;feature=g-sptl">
        <span class="video-time">1:57</span>
        <span class="title" title="Electric Alice visits a Cat Cafe in Shinjuku!">Electric Alice visits a Cat...</span>
        <span class="stat">by <span class="yt-user-name">ElectricAliceAus</span></span>
        <span class="stat view-count"><span class="viewcount">2,833 views</span></span>
      </a>
    </li>
  </ul>
  <h3>Featured</h3>
  <ul>
    <li class="video-list-item">
      <a class="video-list-item-link" href="/watch?v=aXTh4uJObpg&amp;feature=g-feat">
        <span class="video-time">0:50</span>
        <span class="title" title="Roger Federer Highlights">Roger Federer Highlights</span>
        <span class="stat">by <span class="yt-user-name">StarGamesTV</span></span>
        <span class="stat view-count"><span class="viewcount">248 views</span></span>
      </a>
    </li>
  </ul>
</div>
<div class="feed-page"><ul>
  <li>
    <span class="video-time">11:42</span>
    <div class="feed-item-time">1 day ago</div>
    <a class="title" href="/watch?v=zUnVLELDzzI&amp;feature=g-logo-xit">Youtube Haiku - Compilation #1</a>
    <div class="description"><p>Episode #1</p></div>
    <a href="/user/Tharpless?feature=g-logo-xit" class="yt-user-name">Tharpless</a>
    <span class="view-count">664,539 views</span>
  </li>
</ul></div>
</body></html>
"""

LOHP_HTML = """
<html><body>
<div class="context-data-item" data-context-item-id="CE0Q904gtMI" data-context-item-time="1:00"
     data-context-item-title="Golden Eagle Snatches Kid" data-context-item-type="video"
     data-context-item-user="MrNuclearCat" data-context-item-views="23,642,699 views">
  <a href="/user/MrNuclearCat" class="yt-user-name">MrNuclearCat</a>
</div>
<div class="lohp-category-shelf-item-list">
  <h2 class="branded-page-module-title"><a>Entertainment</a></h2>
  <div class="lohp-category-shelf-item context-data-item" data-context-item-id="r5gdbUC9mWU"
       data-context-item-time="1:58" data-context-item-title="Star Trek Into Darkness - Official Trailer (HD)"
       data-context-item-type="video" data-context-item-user="joblomovienetwork"
       data-context-item-views="534,292 views">
    <span class="content-item-time-created">2 days ago</span>
  </div>
</div>
<div class="context-data-item" data-context-item-id="CE0Q904gtMI" data-context-item-type="video"></div>
</body></html>
"""


# --- parsing ----------------------------------------------------------------

def test_parse_guide_layout_feed_and_sidebar():
    data = parse.parse_frontpage(2012, GUIDE_HTML, CAPTURE)

    [video] = data['feed_videos']
    assert video['id'] == 'zUnVLELDzzI'
    assert video['url'] == '/watch?v=zUnVLELDzzI'
    assert video['channel_name'] == 'Tharpless'
    assert video['channel_url'] == '/user/Tharpless'
    assert video['view_count'] == 664539
    assert video['length_text'] == '11:42'
    assert video['duration_seconds'] == 702
    assert video['published_text'] == '1 day ago'
    assert video['published_at'] == CAPTURE - timedelta(days=1)  # before the capture
    assert video['description'] == 'Episode #1'

    spotlight = data['spotlight']
    assert spotlight['title'] == 'Tokyo Cat Cafes'
    assert spotlight['description'] == 'Hello kitty!'
    # full title from the title attribute, not the truncated text
    assert spotlight['items'][0]['title'] == 'Electric Alice visits a Cat Cafe in Shinjuku!'
    assert spotlight['items'][0]['view_count'] == 2833
    assert [v['id'] for v in data['featured']] == ['aXTh4uJObpg']


def test_parse_lohp_layout_dedupes_and_reads_data_attributes():
    data = parse.parse_frontpage(2012, LOHP_HTML, CAPTURE)

    assert [v['id'] for v in data['feed_videos']] == ['CE0Q904gtMI', 'r5gdbUC9mWU']
    eagle, trek = data['feed_videos']
    assert eagle['title'] == 'Golden Eagle Snatches Kid'
    assert eagle['channel_name'] == 'MrNuclearCat'
    assert eagle['view_count'] == 23642699
    assert eagle['length_text'] == '1:00'
    assert trek['published_at'] == CAPTURE - timedelta(days=2)
    assert trek['channel_url'] == '/user/joblomovienetwork'
    assert 'category_name' not in trek  # shelf titles mix channels and categories
    assert data['spotlight'] is None
    assert data['featured'] == []


def test_parse_unknown_markup_returns_empty():
    data = parse.parse_frontpage(2012, '<html><body>Hi</body></html>', CAPTURE)
    assert data == {'feed_videos': [], 'spotlight': None, 'featured': []}


def test_parse_rel_date_variants():
    assert parse.parse_rel_date('3 weeks ago', CAPTURE) == (CAPTURE - timedelta(weeks=3), '3 weeks ago')
    assert parse.parse_rel_date('há 2 dias', CAPTURE) == (CAPTURE - timedelta(days=2), '2 days ago')
    assert parse.parse_rel_date('yesterday', CAPTURE) == (None, 'yesterday')


# --- slot / CDX ---------------------------------------------------------------

def test_slot_target_rounds_down_to_hour_in_template_year():
    now = datetime(2026, 12, 21, 21, 47, 12, tzinfo=timezone.utc)
    target = frontpage.slot_target(2012, now)
    assert target == datetime(2012, 12, 21, 21, 0)
    assert frontpage.slot_id(target) == '2012-12-21T21'


def test_slot_target_converts_to_utc():
    now = datetime(2026, 12, 21, 1, 30, tzinfo=timezone(timedelta(hours=3)))
    assert frontpage.slot_target(2012, now) == datetime(2012, 12, 20, 22, 0)


def test_slot_target_feb_29():
    now = datetime(2028, 2, 29, 5, 0, tzinfo=timezone.utc)
    assert frontpage.slot_target(2012, now) == datetime(2012, 2, 29, 5, 0)
    assert frontpage.slot_target(2013, now) == datetime(2013, 2, 28, 5, 0)


def test_template_year():
    assert frontpage.template_year('2012') == 2012
    assert frontpage.template_year('') == 2012
    assert frontpage.template_year('backtube') == 2012


def test_nearest_first():
    target = datetime(2012, 12, 21, 9, 0)
    stamps = ['20121221003434', '20121221091717', '20121221085427', 'garbage']
    assert wayback.nearest_first(stamps, target) == [
        '20121221085427', '20121221091717', '20121221003434',
    ]


# --- fetching -----------------------------------------------------------------

def test_fetch_slot_saves_first_parseable_capture():
    target = datetime(2012, 6, 15, 12)
    with mock.patch.object(wayback, 'find_captures', return_value=['20120615120500', '20120615130000']), \
         mock.patch.object(wayback, 'download_capture', side_effect=['<html></html>', GUIDE_HTML]) as download, \
         mock.patch.object(frontpage_store, 'save_ok') as save_ok:
        frontpage.fetch_slot('2012-06-15T12', 2012, target)

    assert download.call_count == 2
    sid, capture_ts, data = save_ok.call_args.args
    assert (sid, capture_ts) == ('2012-06-15T12', '20120615130000')
    assert data['feed_videos'][0]['id'] == 'zUnVLELDzzI'


def test_fetch_slot_without_captures_is_a_miss():
    with mock.patch.object(wayback, 'find_captures', return_value=[]), \
         mock.patch.object(frontpage_store, 'save_miss') as save_miss:
        frontpage.fetch_slot('2012-06-15T12', 2012, datetime(2012, 6, 15, 12))
    save_miss.assert_called_once()


def test_fetch_slot_network_failure_is_an_error():
    with mock.patch.object(wayback, 'find_captures', side_effect=OSError('boom')), \
         mock.patch.object(frontpage_store, 'save_error') as save_error:
        frontpage.fetch_slot('2012-06-15T12', 2012, datetime(2012, 6, 15, 12), attempts=3)
    sid, attempts, message = save_error.call_args.args
    assert (sid, attempts) == ('2012-06-15T12', 3)
    assert 'boom' in message


# --- store state ----------------------------------------------------------------

def test_can_retry_transitions():
    now = store_base.now()
    assert frontpage_store.can_retry(None)
    assert not frontpage_store.can_retry({'status': 'ok'})
    assert not frontpage_store.can_retry({'status': 'miss', 'retry_after': now + timedelta(hours=1)})
    assert frontpage_store.can_retry({'status': 'error', 'retry_after': now - timedelta(seconds=1)})
    assert not frontpage_store.can_retry({'status': 'pending', 'lease_until': now + timedelta(minutes=1)})
    # naive datetimes come back from Mongo; they are UTC
    expired = (now - timedelta(minutes=1)).replace(tzinfo=None)
    assert frontpage_store.can_retry({'status': 'pending', 'lease_until': expired})


def test_save_error_backs_off_exponentially_with_cap():
    collection = mock.Mock()
    with mock.patch.object(frontpage_store, '_collection', return_value=collection):
        frontpage_store.save_error('s', 1, 'x')
        frontpage_store.save_error('s', 30, 'x')
    first, last = (c.args[1]['$set'] for c in collection.update_one.call_args_list)
    first_delay = first['retry_after'] - first['updated_at']
    last_delay = last['retry_after'] - last['updated_at']
    assert first_delay == frontpage_store.ERROR_BACKOFF_BASE
    assert last_delay == frontpage_store.ERROR_BACKOFF_MAX


def test_ok_snapshot_is_never_reclaimed():
    with mock.patch.object(frontpage_store, 'get', return_value={'status': 'ok', 'feed_videos': []}), \
         mock.patch.object(frontpage_store, 'try_claim') as try_claim:
        frontpage.ensure_snapshot('2012-06-15T12', 2012, datetime(2012, 6, 15, 12))
    try_claim.assert_not_called()


# --- serving --------------------------------------------------------------------

NOW = datetime(2026, 6, 15, 12, 30, tzinfo=timezone.utc)
OK_DOC = {
    'status': 'ok',
    'capture_ts': '20120615120000',
    **parse.parse_frontpage(2012, GUIDE_HTML, CAPTURE),
}
PLAYLIST = [
    {'type': 'video', 'id': f'vid{i:08d}', 'title': f'Video {i}', 'url': f'/watch?v=vid{i:08d}',
     'thumbnail_url': '', 'view_count': i}
    for i in range(50)
]


def test_get_frontpage_serves_snapshot():
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value=OK_DOC), \
         mock.patch.object(frontpage, '_fill_from_store', side_effect=lambda v: v):
        page = frontpage.get_frontpage(2012, NOW)

    assert page['source'] == 'wayback'
    assert page['slot_id'] == '2012-06-15T12'
    assert page['captured_at'] == CAPTURE
    assert page['featured'][0]['id'] == 'aXTh4uJObpg'


def test_get_frontpage_falls_back_to_playlist_deterministically():
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value={'status': 'miss'}), \
         mock.patch.object(frontpage, '_playlist_videos', return_value=PLAYLIST):
        first = frontpage.get_frontpage(2012, NOW)
        again = frontpage.get_frontpage(2012, NOW + timedelta(minutes=20))
        next_hour = frontpage.get_frontpage(2012, NOW + timedelta(hours=1))

    assert first['source'] == 'playlist'
    assert len(first['videos']) == frontpage.FALLBACK_SIZE
    assert first['videos'] == again['videos']
    assert first['videos'] != next_hour['videos']
    assert first['spotlight'] is None and first['featured'] == []


def test_get_frontpage_scrape_disabled_skips_archive():
    disabled = replace(frontpage.config, frontpage_scrape=False)
    with mock.patch.object(frontpage, 'config', disabled), \
         mock.patch.object(frontpage, 'ensure_snapshot') as ensure, \
         mock.patch.object(frontpage, '_playlist_videos', return_value=PLAYLIST):
        page = frontpage.get_frontpage(2012, NOW)
    ensure.assert_not_called()
    assert page['source'] == 'playlist'


def test_get_frontpage_without_playlist_is_empty():
    no_playlist = replace(frontpage.config, frontpage_playlist='')
    with mock.patch.object(frontpage, 'config', no_playlist), \
         mock.patch.object(frontpage, 'ensure_snapshot', return_value=None):
        page = frontpage.get_frontpage(2012, NOW)
    assert page['source'] == 'none'
    assert page['videos'] == []


# --- integration ----------------------------------------------------------------

def _snapshot_page():
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value=OK_DOC), \
         mock.patch.object(frontpage, '_fill_from_store', side_effect=lambda v: v):
        return frontpage.get_frontpage(2012, NOW)


def _client_2012():
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', '2012')
    return client


def test_home_page_renders_feed_and_sidebar():
    page = _snapshot_page()
    with mock.patch('pages.home.get_frontpage', return_value=page):
        html = _client_2012().get('/').get_data(as_text=True)

    assert 'Youtube Haiku - Compilation #1' in html
    assert '1 day ago' in html
    assert 'Tokyo Cat Cafes' in html
    assert 'title="Electric Alice visits a Cat Cafe in Shinjuku!"' in html
    assert 'Roger Federer Highlights' in html


def test_home_page_hides_sidebar_for_fallback():
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value=None), \
         mock.patch.object(frontpage, '_playlist_videos', return_value=PLAYLIST):
        page = frontpage.get_frontpage(2012, NOW)
    with mock.patch('pages.home.get_frontpage', return_value=page):
        html = _client_2012().get('/').get_data(as_text=True)

    assert 'Spotlight' not in html
    assert page['videos'][0]['title'] in html


def test_guide_ajax_youtube_feed_uses_frontpage():
    page = _snapshot_page()
    with mock.patch('pages.home.get_frontpage', return_value=page):
        data = app.test_client().get('/guide_ajax?action_load_system_feed=1&feed_name=youtube').get_json()
    assert 'Youtube Haiku - Compilation #1' in data['feed_html']


def test_recently_featured_standard_feed_uses_playlist_by_default():
    with mock.patch.object(frontpage, 'ensure_snapshot') as ensure, \
         mock.patch.object(frontpage, '_playlist_videos', return_value=PLAYLIST):
        resp = app.test_client().get('/feeds/api/standardfeeds/recently_featured')
    body = resp.get_data(as_text=True)

    assert frontpage.config.frontpage_api_playlist is True
    ensure.assert_not_called()  # no Wayback capture for the API by default
    assert resp.status_code == 200
    assert 'Video ' in body


def test_recently_featured_standard_feed_can_use_capture():
    import helpers.standardfeeds as standardfeeds

    page = _snapshot_page()
    archive = replace(standardfeeds.config, frontpage_api_playlist=False)
    with mock.patch.object(standardfeeds, 'config', archive), \
         mock.patch('helpers.standardfeeds.get_frontpage', return_value=page) as get_page:
        resp = app.test_client().get('/feeds/api/standardfeeds/recently_featured')
    body = resp.get_data(as_text=True)

    assert get_page.call_args.kwargs == {'use_archive': True}
    assert resp.status_code == 200
    assert 'Youtube Haiku - Compilation #1' in body
    assert '2012-06-15T12:00:00' in body  # feed <updated> is the capture time


def test_get_frontpage_use_archive_false_skips_capture():
    with mock.patch.object(frontpage, 'ensure_snapshot') as ensure, \
         mock.patch.object(frontpage, '_playlist_videos', return_value=PLAYLIST):
        page = frontpage.get_frontpage(2012, NOW, use_archive=False)
    ensure.assert_not_called()
    assert page['source'] == 'playlist'


# --- searches -------------------------------------------------------------------

DAY = datetime(2012, 6, 15)


def _result(video_id, **fields):
    return {
        'type': 'video', 'id': video_id, 'title': f'Title {video_id}', 'url': f'/watch?v={video_id}',
        'thumbnail_url': '', 'length_text': '3:20', 'viewcount_text': '1,234 views',
        'channel_id': f'UC{video_id}', 'channel_name': 'Someone', 'channel_url': '/user/someone', **fields,
    }


def _find_videos(results):
    """Run the searches with a function from the search query to its results."""

    def fetch(query, search_params=None):
        return {'entries': results(query)}

    with mock.patch.object(search, 'get_search_results_innertube', side_effect=fetch) as get_results:
        return search.find_videos(DAY), get_results


def _pool(per_category=15):
    return [
        {**_result(f'{n:02}-{i:02}'), 'view_count': 1234, 'category_name': category}
        for n, category in enumerate(search.CATEGORIES) for i in range(per_category)
    ]


def test_find_videos_searches_the_week_before_the_day():
    videos, get_results = _find_videos(lambda query: [_result(query.split(' after')[0])])
    queries = [call.args[0] for call in get_results.call_args_list]
    assert len(queries) == len(videos) == len(search.CATEGORIES)
    assert 'funny after:2012-06-08 before:2012-06-15' in queries
    comedy = next(video for video in videos if video['id'] == 'funny')
    assert (comedy['category_name'], comedy['view_count']) == ('Comedy', 1234)


def test_find_videos_leaves_unsuitable_results_out():
    unsuitable = [
        _result('film', length_text='1:25:05'),
        _result('live', length_text=''),
        _result('foreign', title='वृन्दावन का दुलारा'),
        _result('song', title='Eminem - Just Lose It (Official Music Video)'),
        _result('channel', type='channel'),
        _result('nursery', title='Old MacDonald - Nursery Rhymes'),
        _result('kids', channel_name='Some Kids'),
        _result('same-channel', channel_id='UCgood'),
        _result('good'),
    ]
    videos, _ = _find_videos(lambda query: [_result('good'), *unsuitable] if query.startswith('funny') else [])
    assert [video['id'] for video in videos] == ['good']


def test_find_videos_keeps_music_videos_in_music():
    song = _result('song', title='Usher - Lemme See (Official Video)')
    videos, _ = _find_videos(lambda query: [song] if query.startswith('music video') else [])
    assert [video['category_name'] for video in videos] == ['Music']


def test_find_videos_survives_a_failed_search():
    def results(query):
        if query.startswith('funny'):
            raise OSError('boom')
        return [_result(query.split(' after')[0])]

    videos, _ = _find_videos(results)
    assert len(videos) == len(search.CATEGORIES) - 1

    with pytest.raises(OSError):
        _find_videos(mock.Mock(side_effect=OSError('boom')))


@pytest.mark.parametrize('found, saved', [(search.MIN_POOL_SIZE, 'save_ok'), (search.MIN_POOL_SIZE - 1, 'save_error')])
def test_fetch_search_stores_the_outcome(found, saved):
    with mock.patch.object(search, 'find_videos', return_value=_pool()[:found]), \
         mock.patch.object(frontpage, 'frontpage_store') as store:
        frontpage.fetch_search('2012-06-15:search', 2012, DAY)
    assert [call[0] for call in store.method_calls] == [saved]


def test_find_videos_stops_searching_when_blocked():
    # The searches that are already running when the last failure comes in still finish.
    fetch = mock.Mock(side_effect=OSError('403'))
    with mock.patch.object(search, 'get_search_results_innertube', fetch), \
         pytest.raises(OSError):
        search.find_videos(DAY)
    assert search.MAX_FAILURES <= fetch.call_count < search.MAX_FAILURES + search.PARALLEL_SEARCHES


@pytest.mark.parametrize('recent', [['old'], []])
def test_search_pool_waits_only_without_recent_videos(recent):
    docs = {'2012-06-13:search': {'status': 'ok', 'feed_videos': recent}} if recent else {}
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value={'status': 'pending'}) as ensure, \
         mock.patch.object(frontpage, 'stored_pool', stored_pool), \
         mock.patch.object(frontpage_store, 'get', side_effect=docs.get):
        assert search_pool(2012, datetime(2012, 6, 15, 12)) == recent
    *args, timeout = ensure.call_args.args
    assert args == ['2012-06-15:search', 2012, DAY, frontpage.fetch_search]
    assert timeout == (0 if recent else frontpage.MAX_SEARCH_WAIT)


def test_search_pool_does_not_search_again():
    with mock.patch.object(frontpage, 'ensure_snapshot') as ensure, \
         mock.patch.object(frontpage, 'stored_pool', stored_pool), \
         mock.patch.object(frontpage_store, 'get', return_value={'status': 'ok', 'feed_videos': ['new']}):
        assert search_pool(2012, datetime(2012, 6, 15, 12)) == ['new']
    ensure.assert_not_called()


@pytest.mark.parametrize('year', [2009, 2010, 2011, 2012, 2013])
def test_arrange_changes_hourly_and_repeats_no_video(year):
    first = search.arrange(_pool(), year, '2012-06-15T12')
    assert first == search.arrange(_pool(), year, '2012-06-15T12')
    assert first != search.arrange(_pool(), year, '2012-06-15T13')
    ids = [video['id'] for video in first['feed_videos'] + first['featured']]
    assert len(ids) >= 20
    assert len(ids) == len(set(ids))


def test_get_frontpage_searches_by_default(frontpage_pool):
    from config import Config

    frontpage_pool.return_value = _pool()
    with mock.patch.object(frontpage, 'config', Config(frontpage_scrape=False, frontpage_playlist='')), \
         mock.patch.object(frontpage, 'ensure_snapshot') as ensure:
        page = frontpage.get_frontpage(2012, NOW)
        api = frontpage.get_frontpage(2012, NOW, use_archive=False)
    ensure.assert_not_called()
    assert page['source'] == api['source'] == 'search'
    assert len(page['videos']) == 20


def test_get_frontpage_searches_when_there_is_no_capture(frontpage_pool):
    frontpage_pool.return_value = _pool()
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value={'status': 'miss'}):
        assert frontpage.get_frontpage(2012, NOW)['source'] == 'search'


@pytest.mark.parametrize('layout, titles', [
    ('2009', ['Videos Being Watched Now', 'Featured Videos', 'Most Popular']),
    ('2010', ['Videos Being Watched Now', 'Featured Videos', 'Most Popular']),
    ('2011', ['Most Popular', 'Comedy', 'Howto &amp; Style']),
    ('2012', ['uploaded in <strong>Comedy</strong>']),
    ('2013', ['Music', 'Comedy', 'People &amp; Blogs']),
])
def test_home_page_shows_every_video_found(layout, titles, frontpage_pool):
    frontpage_pool.return_value = _pool()
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    with mock.patch.object(frontpage, 'ensure_snapshot', return_value=None):
        html = client.get('/').get_data(as_text=True)
        page = frontpage.get_frontpage(int(layout))
    assert all(title in html for title in titles)
    shown = page['videos'] + (page['featured'] if layout != '2009' else [])
    assert [video['id'] for video in shown if f'/watch?v={video["id"]}' not in html] == []
