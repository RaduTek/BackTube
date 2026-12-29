"""The embedded player and the Share panel. No network, no database."""

import re
from types import SimpleNamespace
from unittest import mock

import pytest
from werkzeug.exceptions import NotFound

from app import app
from helpers import player, video_token
from helpers.parsers import parse_start_time
from pages import embed, share

VIDEO_ID = 'aaaaaaaaaaa'
LAYOUTS = ['2009', '2010', '2011', '2012', '2013']
CORE_2013 = '/site_assets/2013/js_src/www-core-vflvRYyqy.js'


@pytest.fixture(autouse=True)
def video():
    data = {'video': {'title': 'A <b> title', 'channel_name': 'Someone', 'duration': '3:00'}}
    related = {'related': [{'type': 'video', 'id': 'relatedvideo', 'title': 'Next'}]}
    formats = [{'format_id': itag} for itag in ('134', '140')]
    with (
        mock.patch.object(embed, 'get_watch_data', return_value=data) as get_watch_data,
        mock.patch.object(embed, 'get_watch_related', return_value=related),
        mock.patch.object(player, 'get_media_formats', return_value=formats),
        mock.patch.object(share.video_store, 'get', return_value=SimpleNamespace(title='A & B')),
    ):
        yield get_watch_data


def _get(path, layout=None):
    client = app.test_client()
    if layout:
        client.set_cookie('backtube_preferred_version', layout)
    return client.get(path)


@pytest.mark.parametrize('version', LAYOUTS)
def test_url_picks_the_player(version):
    response = _get(f'/embed/{VIDEO_ID}?version={version}', layout='2012' if version == '2013' else '2013')
    page = response.get_data(as_text=True)
    assert response.status_code == 200
    assert (CORE_2013 in page) == (version == '2013')
    assert f'/html5_player_template?version={version}' in page
    assert f'/site_assets/{version}/watch_as3-' in page  # the Flash fallback
    assert '<title>A &lt;b&gt; title' in page
    assert 'Set-Cookie' not in response.headers


@pytest.mark.parametrize('query', ['', '?version=1999', '?version='])
def test_other_versions_use_the_visitors_layout(query):
    page = _get(f'/embed/{VIDEO_ID}{query}', layout='2013').get_data(as_text=True)
    assert CORE_2013 in page
    assert '"/html5_player_template"' in page


def test_version_only_applies_to_its_request():
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', '2012')
    client.get(f'/embed/{VIDEO_ID}?version=2013')
    assert CORE_2013 not in client.get(f'/embed/{VIDEO_ID}').get_data(as_text=True)


def test_player_template_follows_the_url():
    assert _get('/html5_player_template?version=2013', '2012').data == _get('/html5_player_template', '2013').data
    assert _get('/html5_player_template', '2012').data != _get('/html5_player_template', '2013').data


def test_options():
    page = _get(f'/embed/{VIDEO_ID}').get_data(as_text=True)
    assert '"autoplay": "0"' in page and 'relatedvideo' in page and '"start"' not in page
    page = _get(f'/embed/{VIDEO_ID}?autoplay=1&rel=0&start=90').get_data(as_text=True)
    assert '"autoplay": "1"' in page and 'relatedvideo' not in page and '"start": "90"' in page


def test_flash_player():
    page = _get(f'/embed/{VIDEO_ID}?version=2010&player=flash').get_data(as_text=True)
    assert '"html5": false' in page and '/site_assets/2010/watch_as3-' in page


def test_signed_urls(monkeypatch):
    monkeypatch.setattr(video_token, 'config', SimpleNamespace(video_token_secret='secret', video_token_ttl_hours=12))
    assert 'tok%3D' in _get(f'/embed/{VIDEO_ID}').get_data(as_text=True)


def test_bad_id_is_not_looked_up(video):
    response = _get('/embed/bad')
    assert response.status_code == 404
    assert b'id="error"' in response.data and b'<script' not in response.data
    video.assert_not_called()


@pytest.mark.parametrize('error, code, message', [
    (NotFound('This video is private.'), 404, b'This video is private.'),
    (RuntimeError('secret detail'), 500, b'unavailable right now'),
])
def test_errors_stay_small(video, error, code, message):
    video.side_effect = error
    response = _get(f'/embed/{VIDEO_ID}')
    assert response.status_code == code
    assert message in response.data and b'secret detail' not in response.data and len(response.data) < 3000


@pytest.mark.parametrize('text, seconds', [
    ('90', 90), ('90s', 90), ('1m30s', 90), ('1h2m3s', 3723), ('2M', 120),
    ('', 0), (None, 0), ('abc', 0), ('-5', 0), ('1:30', 0),
])
def test_parse_start_time(text, seconds):
    assert parse_start_time(text) == seconds


@pytest.mark.parametrize('layout, new_share', [('2010', ''), ('2011', ''), ('2012', ''), ('2013', '&new_share=1')])
def test_share_panel(layout, new_share):
    query = f'video_id={VIDEO_ID}{new_share}'
    box = _get(f'/share_ajax?action_get_share_box=1&{query}', layout).get_json()
    assert box['url_short'] == f'http://localhost/watch?v={VIDEO_ID}'
    assert box['url_long'] == f'https://www.youtube.com/watch?v={VIDEO_ID}'
    # What the scripts use without checking that it exists
    for name in ('share-panel-url', 'share-panel-start-at', 'share-panel-start-at-time', 'share-panel-long-url',
                 'share-panel-embed', 'share-panel-embed-container', 'share-panel-services'):
        assert re.search(rf'class="[^"]*(?<![\w-]){name}(?![\w-])', box['share_html']), name
    assert 'text=A+%26+B' in box['share_html']

    code = _get(f'/share_ajax?action_get_embed=1&{query}', layout).get_json()
    assert code['iframe_url'] == f'http://localhost/embed/{VIDEO_ID}?version={layout}'
    assert '__url__' in code['iframe_code']
    assert f'<option value="{layout}" selected>' in code['embed_html']
    for name in ('embed-version', 'delayed-cookies', 'use-https', 'show-related'):
        assert f'name="{name}"' in code['embed_html']
    assert ('embed-layout-options' in code['embed_html']) == (layout == '2013')


def test_share_bar_of_the_2013_player():
    box = _get(f'/share_ajax?action_get_share_box=1&video_id={VIDEO_ID}&panel_type=share_bar').get_json()
    assert 'share-bar-close' in box['share_html'] and 'share-panel-url' in box['share_html']


@pytest.mark.parametrize('query', ['', 'action_get_share_box=1', f'video_id={VIDEO_ID}'])
def test_bad_share_requests(query):
    assert _get(f'/share_ajax?{query}').status_code == 400
