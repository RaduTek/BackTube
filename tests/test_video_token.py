"""Signed video URLs: /get_video, /media and /get_video_info with a secret set."""

import dataclasses
import sys
from unittest import mock
from urllib.parse import parse_qs, parse_qsl, urlsplit

import pytest
from pymongo.errors import DuplicateKeyError

from app import app
from config import config
from helpers import player, video_token, viewcount, visitor
from helpers.gdata import music, streams
from helpers.store import views as views_store
from pages import backtube as backtube_pages, watch

START = video_token.EPOCH + 1000 * 1800
HOUR = 3600
FORMATS = [{'format_id': i} for i in ('134', '135', '139', '140')]


class Clock:
    now = START

    def __call__(self):
        return self.now


@pytest.fixture(autouse=True)
def clock(monkeypatch):
    clock = Clock()
    monkeypatch.setattr(video_token, '_now', clock)
    return clock


@pytest.fixture(autouse=True)
def site(tmp_path, monkeypatch):
    """A secret, and the video "abc" downloaded in two qualities."""

    folder = tmp_path / 'media' / 'abc'
    folder.mkdir(parents=True)
    saved = {}
    for quality in ('medium', 'large'):
        (folder / f'video_{quality}.mp4').write_bytes(b'x' * 2048)
        saved[quality] = {'file': f'video_{quality}.mp4'}
    patched = dataclasses.replace(config, cache_dir=str(tmp_path), video_token_secret='secret')
    for module in (sys.modules['app'], backtube_pages, player, video_token):
        monkeypatch.setattr(module, 'config', patched)
    monkeypatch.setattr(player.media_store, 'get_saved', lambda video_id: saved)
    monkeypatch.setattr(player, 'get_media_formats', lambda video_id: FORMATS)
    monkeypatch.setattr(viewcount.video_store, 'get', lambda video_id: None)


@pytest.fixture
def views(clock):
    """Counted views, with the markers of claimed ones kept in memory."""

    markers, counted = {}, []

    def update_one(query, update, upsert):
        if markers.get(query['_id'], 0) > clock.now:
            raise DuplicateKeyError('dup')
        window = update['$set']['expires_at'] - query['expires_at']['$lte']
        markers[query['_id']] = clock.now + window.total_seconds()

    dedupe = mock.Mock()
    dedupe.update_one.side_effect = update_one
    with mock.patch.object(views_store, 'get_collection', return_value=dedupe), \
         mock.patch.object(views_store, 'record_view', side_effect=counted.append):
        yield counted


def issue(quality='medium', cookie='v' * 22, **kwargs):
    headers = {'Cookie': f'{visitor.VISITOR_COOKIE}={cookie}'} if cookie else {}
    with app.test_request_context('/', headers=headers):
        return video_token.video_url('abc', quality, **kwargs)


def get(url):
    return app.test_client().get(url)


def play(url):
    response = app.test_client().get(url, follow_redirects=True)
    assert response.status_code == 200
    assert response.data == b'x' * 2048


# --- /get_video ---------------------------------------------------------------------

def test_url_format():
    url = issue(container='flv')
    assert [name for name, _ in parse_qsl(urlsplit(url).query)] == ['v', 'q', 'container', 'pt', 'exp', 'tok']
    assert parse_qs(urlsplit(url).query)['exp'] == [str(1000 * 1800 + 12 * HOUR)]


def test_epoch_is_2026():
    from datetime import datetime, timezone
    assert video_token.EPOCH == datetime(2026, 1, 1, tzinfo=timezone.utc).timestamp()


def test_issued_url_plays(views):
    play(issue())


@pytest.mark.parametrize('change', [
    lambda url: '/get_video?v=abc&q=medium',
    lambda url: '/get_video',
    lambda url: url.split('&tok=')[0],
    lambda url: url.split('&tok=')[0] + '&tok=',
    lambda url: url[:-2],
    lambda url: url + 'é',
    lambda url: url.replace('v=abc', 'v=abd'),
    lambda url: url.replace('q=medium', 'q=large'),
    lambda url: url.replace('exp=', 'exp=9'),
    lambda url: url.replace('pt=', 'pt=x'),
    lambda url: url.replace('&tok=', '&begin=5&tok='),
    lambda url: url.replace('&tok=', '&fallback=1&tok='),
    lambda url: url.replace('?', '?begin=5&'),
])
def test_other_urls_are_refused(change):
    with mock.patch.object(player.media_store, 'get_saved') as lookup:
        response = get(change(issue()))
    assert (response.status_code, response.mimetype) == (403, 'text/plain')
    lookup.assert_not_called()


def test_url_expires(clock):
    url = issue()
    clock.now += 12 * HOUR - 1
    assert get(url).status_code == 302
    clock.now += 1
    assert get(url).status_code == 403


def test_another_secret_is_refused(monkeypatch):
    url = issue()
    monkeypatch.setattr(video_token, 'config', dataclasses.replace(video_token.config, video_token_secret='other'))
    assert get(url).status_code == 403


@pytest.mark.parametrize('extras, expected', [
    ('&begin=2500', {'begin': '2500'}),
    ('&cpn=x&begin=2500', {'begin': '2500'}),
    ('&v=other&q=large&container=flv&fallback=1&exp=1&pt=x', {}),
])
def test_only_begin_is_used_after_the_token(extras, expected):
    url = issue()
    with app.test_request_context(url):
        signed = video_token.video_params().to_dict()
    with app.test_request_context(url + extras):
        assert video_token.video_params().to_dict() == {**signed, **expected}


def test_without_a_secret_nothing_is_signed(monkeypatch):
    monkeypatch.setattr(video_token, 'config', config)
    assert config.video_token_secret == ''
    assert issue(container='flv') == '/get_video?v=abc&q=medium&container=flv'
    response = get('/get_video?v=abc&q=medium')
    assert response.location == '/media/abc/video_medium.mp4'


# --- /media ---------------------------------------------------------------------------

def test_media_needs_its_own_token(clock, views):
    assert get('/media/abc/video_medium.mp4').status_code == 403
    media = get(issue()).location
    assert get(media.replace('medium', 'large')).status_code == 403
    assert get('/media/abc/video_medium.mp4?' + urlsplit(issue()).query).status_code == 403
    assert views == []

    clock.now += 12 * HOUR - 1
    assert get(media).status_code == 200
    clock.now += 1
    assert get(media).status_code == 403


# --- counting views ---------------------------------------------------------------------

def test_quality_switches_and_replays_count_once(clock, views):
    medium, large = issue('medium'), issue('large')
    play(medium)
    play(medium)
    clock.now += 2 * HOUR
    play(large)
    assert views == ['abc']


@pytest.mark.parametrize('length, seconds', [
    ('4:00', 240),
    ('1:00:05', 3605),
    ('0:10', 60),       # at least a minute
    (None, 30 * 60),    # the setting
    ('LIVE', 30 * 60),
])
def test_reload_counts_once_the_videos_length_has_passed(clock, views, monkeypatch, length, seconds):
    monkeypatch.setattr(viewcount.video_store, 'get', lambda video_id: mock.Mock(duration=length, length_text=None))
    clock.now += 17
    play(issue())
    clock.now += seconds - 1
    play(issue())
    assert views == ['abc']
    clock.now += 1
    play(issue())
    assert views == ['abc'] * 2


def test_page_load_in_the_cooldown_never_counts(clock, views):
    play(issue('medium'))
    clock.now += 60
    medium, large = issue('medium'), issue('large')
    play(medium)
    clock.now += 2 * HOUR
    play(large)
    assert views == ['abc']


def test_one_request_issues_one_player_token(clock):
    with app.test_request_context('/'):
        first = video_token.player_token('abc')
        clock.now += 1
        assert video_token.player_token('abc') == first
        assert video_token.viewer_of(video_token.player_token('abd')) != video_token.viewer_of(first)


def test_visitors_with_one_address_count_separately(views):
    play(issue(cookie='a' * 22))
    play(issue(cookie='b' * 22))
    assert views == ['abc'] * 2


def test_clients_without_cookies_go_by_address_and_user_agent():
    def token(agent, address='1.2.3.4', cookie=''):
        with app.test_request_context('/feeds/api/videos', headers={'User-Agent': agent, 'Cookie': cookie},
                                      environ_base={'REMOTE_ADDR': address}):
            return video_token.player_token('abc')

    assert token('A') == token('A')
    assert token('A') == token('A', cookie=f'{visitor.VISITOR_COOKIE}=bad!')
    assert len({token('A'), token('B'), token('A', '5.6.7.8')}) == 3


# --- the visitor cookie -----------------------------------------------------------------

@pytest.mark.parametrize('secret', ['', 'secret'])
def test_first_page_sets_the_visitor_once(monkeypatch, secret):
    monkeypatch.setattr(video_token, 'config', dataclasses.replace(config, video_token_secret=secret))
    client = app.test_client()
    response = client.get('/')  # redirects to the version selector
    assert response.status_code == 302
    cookie = client.get_cookie(visitor.VISITOR_COOKIE)
    assert len(cookie.value) == 22
    assert cookie.http_only and cookie.same_site == 'Lax' and cookie.max_age == 365 * 24 * HOUR
    assert 'Set-Cookie' not in client.get('/backtube').headers


def test_first_watch_page_already_uses_the_new_visitor():
    with app.test_request_context('/watch?v=abc'):
        app.preprocess_request()
        first = video_token.player_token('abc')
        response = app.process_response(app.response_class())
    cookie = response.headers['Set-Cookie'].split(';')[0]
    with app.test_request_context('/watch?v=abc', headers={'Cookie': cookie}):
        app.preprocess_request()
        assert video_token.player_token('abc') == first


@pytest.mark.parametrize('path', [
    '/feeds/api/videos', '/get_video', '/get_video_info', '/media/abc/video_medium.mp4',
    '/site_assets/backtube/logo.svg', '/backtube_test',
])
def test_other_responses_set_no_cookie(path):
    with app.test_request_context(path):
        app.preprocess_request()
        assert 'Set-Cookie' not in app.process_response(app.response_class()).headers


# --- /get_video_info ----------------------------------------------------------------------

def test_get_video_info_signs_urls_for_the_flash_player():
    video = {'title': 'A', 'channel_name': 'B', 'duration': '1:05'}
    client = app.test_client()
    client.set_cookie(visitor.VISITOR_COOKIE, 'v' * 22)
    with mock.patch.object(watch, 'get_watch_data', return_value={'video': video}), \
         mock.patch.object(watch, 'get_media_formats', return_value=FORMATS):
        reply = parse_qs(client.get('/get_video_info?video_id=abc&el=detailpage').get_data(as_text=True))
    assert reply['status'] == ['ok']
    url = reply['fmt_url_map'][0].split(',')[0].split('|')[1]
    assert verified(url)

    # The same visitor as on the page, so that the cooldown between views holds
    with app.test_request_context('/watch', headers={'Cookie': f'{visitor.VISITOR_COOKIE}={"v" * 22}'}):
        page_pt = video_token.player_token('abc')
    pt = parse_qs(urlsplit(url).query)['pt'][0]
    assert video_token.viewer_of(pt) == video_token.viewer_of(page_pt)


def test_get_video_info_signs_urls_for_the_html5_player():
    video = {'title': 'A', 'channel_name': 'B', 'duration': '1:05'}
    with mock.patch.object(watch, 'get_watch_data', return_value={'video': video}), \
         mock.patch.object(watch, 'get_watch_related', return_value={'related': []}), \
         mock.patch.object(player, 'get_media_formats', return_value=FORMATS):
        response = app.test_client().get('/get_video_info?html5=1&video_id=abc')
    reply = parse_qs(response.get_data(as_text=True))
    assert reply['status'] == ['ok']
    assert verified(dict(parse_qsl(reply['url_encoded_fmt_stream_map'][0].split(',')[0]))['url'])
    assert 'fmt_url_map' not in reply


# --- everything that issues URLs ------------------------------------------------------------

def verified(url):
    parts = urlsplit(url)
    with app.test_request_context(f'{parts.path}?{parts.query}'):
        return parts.path == '/get_video' and video_token.video_params() is not None


def test_player_urls_are_signed():
    with app.test_request_context('/watch'):
        data = player.get_player_data('abc')
    html5 = data['player_config']['args']['url_encoded_fmt_stream_map']
    args = data['fallback_config']['args']
    urls = [dict(parse_qsl(part))['url']
            for streams_map in (html5, args['url_encoded_fmt_stream_map']) for part in streams_map.split(',')]
    urls += [part.split('|')[1] for name in ('fmt_stream_map', 'fmt_url_map') for part in args[name].split(',')]
    assert len(urls) == 8 and all(map(verified, urls))
    assert len({parse_qs(urlsplit(url).query)['pt'][0] for url in urls}) == 1


def test_api_urls_are_signed():
    with app.test_request_context('/feeds/api/videos'), \
         mock.patch.object(streams.media_store, 'get_formats', return_value=None):
        contents = streams.build_media_contents('abc') + music.audio_contents('abc')
        macros = app.jinja_env.get_template('api/_macros.xml.j2').module
        entry = str(macros.video_media_group({'id': 'abc', 'title': 'A'}, 'http://localhost'))
    assert len(contents) == 8 and all(verified(content['url']) for content in contents)
    url = entry.split('<media:content url="')[1].split('"')[0]
    assert '&amp;tok=' in url and verified(url.replace('&amp;', '&'))


def test_live_delivery_in_api_urls_is_signed():
    with app.test_request_context('/feeds/api/videos?delivery=live'), \
         mock.patch.object(streams.media_store, 'get_formats', return_value=None):
        contents = streams.build_media_contents('abc')
    assert contents and all('&delivery=live&' in c['url'] and verified(c['url']) for c in contents)


def test_cached_videos_page_urls_are_signed(as_admin):
    row = {'video_id': 'abc', 'has_meta': False, 'title': None, 'views': 0, 'last_saved_at': 1766300000,
           'saved': {'medium': {'file': 'video_medium.mp4', 'type': 'video/mp4', 'saved_at': 1766300000}}}
    with mock.patch.object(views_store, 'list_cached', return_value=([row], 1)):
        body = get('/backtube/admin/videos').get_data(as_text=True)
    url = body.split('href="/get_video')[1].split('"')[0].replace('&amp;', '&')
    assert verified('/get_video' + url)
