"""Local view counting (/media) and the /backtube statistics, popular and cached-video pages.

No database: the Mongo collections are mocks and the media dir is a tmp dir.
"""

import dataclasses
import sys
from datetime import datetime, timezone
from unittest import mock

import pytest
from pymongo.errors import DuplicateKeyError

from app import app
from config import config
from helpers import player, viewcount
from helpers.store import views as views_store
from pages import backtube as backtube_pages

NOW = datetime(2026, 12, 21, 15, 0, tzinfo=timezone.utc)


# --- counting policy --------------------------------------------------------------

@pytest.mark.parametrize('header, counted', [
    (None, True),
    ('', True),
    ('bytes=0-', True),
    ('bytes=0-1023', True),
    ('bytes=0-99,500-600', True),
    ('bytes=500-', False),
    ('bytes=-500', False),
    ('items=0-', False),
])
def test_starts_at_zero(header, counted):
    assert viewcount.starts_at_zero(header) is counted


@pytest.mark.parametrize('method, path, header, expected', [
    ('GET', 'abc123/video_medium.mp4', None, 'abc123'),
    ('GET', 'abc123/audio_high.m4a', 'bytes=0-', 'abc123'),
    ('GET', 'abc123/video_medium.flv', None, 'abc123'),
    ('GET', 'abc123/video_medium.mp4', 'bytes=1000-', None),
    ('HEAD', 'abc123/video_medium.mp4', None, None),
    ('GET', 'abc123/info.json', None, None),
    ('GET', 'video_medium.mp4', None, None),
    ('GET', 'a/b/video_medium.mp4', None, None),
])
def test_should_count(method, path, header, expected):
    assert viewcount.should_count(method, path, header) == expected


def test_count_view_skips_deduped_request():
    with mock.patch.object(views_store, 'claim_view', return_value=False), \
         mock.patch.object(views_store, 'record_view') as record:
        assert not viewcount.count_view('GET', 'abc/video_medium.mp4', None, '1.2.3.4')
    record.assert_not_called()


# --- store ------------------------------------------------------------------------

def _collections(**named):
    return mock.patch.object(views_store, 'get_collection', side_effect=lambda name: named[name])


def test_claim_view_first_request_counts_repeat_does_not():
    dedupe = mock.Mock()
    with _collections(view_dedupe=dedupe):
        assert views_store.claim_view('1.2.3.4', 'abc', now=NOW)
        query, update = dedupe.update_one.call_args.args
        assert query == {'_id': '1.2.3.4|abc', 'expires_at': {'$lte': NOW}}
        assert update['$set']['expires_at'] == NOW + views_store.DEDUPE_WINDOW
        assert dedupe.update_one.call_args.kwargs == {'upsert': True}

        dedupe.update_one.side_effect = DuplicateKeyError('dup')
        assert not views_store.claim_view('1.2.3.4', 'abc', now=NOW)


def test_record_view_bumps_day_bucket_and_total():
    daily, media = mock.Mock(), mock.Mock()
    with _collections(video_views=daily, media=media):
        views_store.record_view('abc', now=NOW)
    daily.update_one.assert_called_once_with(
        {'_id': 'abc:2026-12-21'},
        {'$inc': {'count': 1}, '$setOnInsert': {'video_id': 'abc', 'day': '2026-12-21'}},
        upsert=True,
    )
    media.update_one.assert_called_once_with(
        {'_id': 'abc'},
        {'$inc': {'views': 1}, '$set': {'last_viewed_at': NOW}},
    )


def test_since_day_periods():
    assert views_store.since_day('day', NOW) == '2026-12-21'
    assert views_store.since_day('week', NOW) == '2026-12-15'
    assert views_store.since_day('month', NOW) == '2026-11-22'
    assert views_store.since_day('all', NOW) is None


def test_store_failures_are_swallowed():
    broken = mock.Mock()
    broken.update_one.side_effect = RuntimeError('mongo down')
    broken.aggregate.side_effect = RuntimeError('mongo down')
    with _collections(video_views=broken, media=broken, view_dedupe=broken):
        views_store.record_view('abc')
        assert views_store.claim_view('x', 'abc')
        assert views_store.top_videos('week') == []
        assert views_store.list_cached('q') == ([], 0)


# --- /media hook --------------------------------------------------------------------

@pytest.fixture
def media_file(tmp_path, monkeypatch):
    video_dir = tmp_path / 'media' / 'abc123'
    video_dir.mkdir(parents=True)
    (video_dir / 'video_medium.mp4').write_bytes(b'x' * 2048)
    # config is a frozen dataclass: swap in a copy wherever it is read
    patched = dataclasses.replace(config, cache_dir=str(tmp_path))
    for module in (sys.modules['app'], backtube_pages, player):
        monkeypatch.setattr(module, 'config', patched)
    return '/media/abc123/video_medium.mp4'


@pytest.mark.parametrize('headers, counted', [
    ({}, True),
    ({'Range': 'bytes=0-'}, True),
    ({'Range': 'bytes=1024-'}, False),
])
def test_media_route_counts_start_of_file(media_file, headers, counted):
    with mock.patch.object(views_store, 'claim_view', return_value=True), \
         mock.patch.object(views_store, 'record_view') as record:
        response = app.test_client().get(media_file, headers=headers)
    assert response.status_code in (200, 206)
    assert record.called is counted
    if counted:
        record.assert_called_once_with('abc123')


def test_media_route_does_not_count_missing_file(media_file):
    with mock.patch.object(views_store, 'record_view') as record:
        response = app.test_client().get('/media/abc123/video_hd720.mp4')
    assert response.status_code == 404
    record.assert_not_called()


# --- pages ----------------------------------------------------------------------------

ROW = {
    'video_id': 'abc123',
    'has_meta': True,
    'title': 'A <cached> video',
    'channel_name': 'Some Channel',
    'channel_id': 'UC1',
    'length_text': '3:21',
    'views': 7,
}


def test_popular_page_renders():
    with mock.patch.object(views_store, 'top_videos', return_value=[ROW]) as top, \
         mock.patch.object(views_store, 'views_since', return_value=7):
        response = app.test_client().get('/backtube/popular?period=day')
    assert response.status_code == 200
    top.assert_called_once_with('day', limit=25)
    body = response.get_data(as_text=True)
    assert 'A &lt;cached&gt; video' in body
    assert '/watch?v=abc123' in body


def test_videos_page_renders_with_search_and_pager(media_file, as_admin):
    row = dict(ROW, has_meta=False, title=None, saved={
        'medium': {'file': 'video_medium.mp4', 'type': 'video/mp4', 'saved_at': 1766300000},
    }, last_saved_at=1766300000)
    with mock.patch.object(views_store, 'list_cached', return_value=([row], 61)) as listing:
        response = app.test_client().get('/backtube/admin/videos?q=cats&sort=views&page=2')
    assert response.status_code == 200
    listing.assert_called_once_with('cats', 'views', 2, 30)
    body = response.get_data(as_text=True)
    assert 'metadata expired' in body
    assert '<a href="/get_video?v=abc123&amp;q=medium">medium</a> &middot; 2.0 KB' in body
    assert '/backtube/admin/videos?q=cats&amp;sort=views&amp;page=3' in body


def test_settings_page_renders():
    response = app.test_client().get('/backtube')
    assert response.status_code == 200
    body = response.get_data(as_text=True)
    assert 'name="layout" value="2012" checked' in body
    assert '<ul id="footer-links-primary">' in body
    assert '<li><a href="/backtube/popular">Popular videos</a></li>' in body


def test_player_setting_is_saved():
    client = app.test_client()
    body = client.get('/backtube').get_data(as_text=True)
    assert 'name="player" value="auto" checked' in body
    assert '<option value="default" class="bt-current" selected>' in body

    response = client.post('/backtube', data={'player': 'flash', 'flash_version': '2010'})
    assert response.status_code == 303
    assert client.get_cookie('backtube_preferred_player').value == 'flash'
    assert client.get_cookie('backtube_preferred_flash_version').value == '2010'
    assert client.get_cookie('backtube_preferred_version') is None
    body = client.get(response.location).get_data(as_text=True)
    assert 'name="player" value="flash" checked' in body
    assert '<option value="2010" class="bt-current" selected>' in body
    assert 'Settings saved' in body


def test_advanced_settings_reset():
    client = app.test_client()
    client.post('/backtube', data={'layout': '2011'})
    client.post('/backtube', data={'player': 'flash', 'flash_version': '2010'})
    # The browser sends the form's other fields along with the button.
    response = client.post('/backtube', data={
        'player': 'flash', 'flash_version': '2010', 'reset': 'Reset to defaults'})
    assert response.status_code == 303
    assert client.get_cookie('backtube_preferred_player') is None
    assert client.get_cookie('backtube_preferred_flash_version') is None
    assert client.get_cookie('backtube_preferred_version').value == '2011'
    body = client.get(response.location).get_data(as_text=True)
    assert 'name="player" value="auto" checked' in body
    assert '<option value="default" class="bt-current" selected>' in body
    assert 'Settings reset to defaults' in body


def test_version_setting_is_saved():
    client = app.test_client()
    response = client.post('/backtube', data={'layout': '2011'})
    assert (response.status_code, response.location) == (303, '/')
    assert client.get_cookie('backtube_preferred_version').value == '2011'


@pytest.mark.parametrize('data', [
    {}, {'player': 'other', 'flash_version': 'default'}, {'player': 'flash', 'flash_version': '2008'}, {'layout': 'other'}])
def test_invalid_settings_are_rejected(data):
    assert app.test_client().post('/backtube', data=data).status_code == 400


def test_stats_page_renders(media_file):
    with mock.patch.object(views_store, 'count_cached', return_value=1), \
         mock.patch.object(views_store, 'views_since', return_value=3), \
         mock.patch.object(views_store, 'top_videos', return_value=[ROW]), \
         mock.patch.object(backtube_pages.cleanup, 'last_run', return_value={
             'at': NOW, 'report': {'media_expired': 4, 'bytes_freed': 3 * 1024 * 1024},
         }):
        response = app.test_client().get('/backtube/stats')
    assert response.status_code == 200
    body = response.get_data(as_text=True)
    assert '2.0 KB' in body
    assert 'Last cache cleanup 2026-12-21 15:00' in body
    assert '4 expired' in body and '3.0 MB freed' in body


def test_about_page_renders():
    response = app.test_client().get('/backtube/about')
    assert response.status_code == 200
    body = response.get_data(as_text=True)
    assert config.version in body
    assert 'https://github.com/RaduTek/BackTube' in body


def test_report_bug_page_shows_versions():
    agent = 'Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 5.1; Trident/4.0; <b>)'
    response = app.test_client().get('/backtube/reportbug', headers={'User-Agent': agent})
    assert response.status_code == 200
    body = response.get_data(as_text=True)
    for text in (config.version, 'Internet Explorer 8', 'Windows XP', 'Trident/4.0; &lt;b&gt;'):
        assert text in body
    assert 'https://github.com/RaduTek/BackTube/issues' in body
    assert 'id="bt-flash-version"' in body
    assert app.test_client().get('/static/site_assets/backtube/flash-version.js').status_code == 200


@pytest.mark.parametrize('commit, shown', [
    ('67b7b94', f'<td>{config.version} (67b7b94)</td>'),
    (None, f'<td>{config.version}</td>'),
])
def test_report_bug_page_shows_commit(commit, shown):
    with mock.patch.object(backtube_pages, 'COMMIT', commit):
        response = app.test_client().get('/backtube/reportbug')
    assert shown in response.get_data(as_text=True)


def test_report_bug_page_without_user_agent():
    response = app.test_client().get('/backtube/reportbug', headers={'User-Agent': ''})
    assert response.status_code == 200
    assert 'Not sent' in response.get_data(as_text=True)
