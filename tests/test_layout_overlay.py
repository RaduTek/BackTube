"""The quick layout switcher on every layout's pages. No network, no database."""

import json
import re
from html import unescape

import pytest
from flask import render_template

from app import app
from helpers.flags import LAYOUTS

SCRIPT = '/site_assets/backtube/layout-overlay.js'


def _get(path, layout):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(path)


def _check(html, layout):
    assert html.count(SCRIPT) == 1
    tag = re.search(r'<script id="bt-overlay-js"[^>]*></script>\s*</body>', html).group()
    assert f'data-current="{layout}"' in tag
    listed = json.loads(unescape(re.search(r"data-layouts='([^']*)'", tag).group(1)))
    assert listed == [list(item) for item in LAYOUTS.items()]


@pytest.mark.parametrize('layout', LAYOUTS)
def test_layout_loads_the_switcher(layout):
    with app.test_request_context('/', headers={'Cookie': f'backtube_preferred_version={layout}'}):
        _check(render_template(f'{layout}/_root.html.j2'), layout)


@pytest.mark.parametrize('layout', LAYOUTS)
def test_error_page_loads_the_switcher(layout):
    response = _get('/no-such-page', layout)
    assert response.status_code == 404
    _check(response.get_data(as_text=True), layout)


@pytest.mark.parametrize('path, page', [
    ('/', ''),
    ('/results?search_query=zoo', ''),
    ('/watch?v=jNQXAC9IVRw', 'watch'),
    ('/playlist?list=PL1', 'playlist'),
    ('/user/jawed', 'channel'),
    ('/channel/UC1/videos', 'channel'),
])
def test_switcher_knows_the_type_of_page(path, page):
    with app.test_request_context(path):
        assert f'data-page="{page}"' in render_template('_layout_overlay.html.j2')


@pytest.mark.parametrize('page', ['watch', 'playlist', 'channel'])
@pytest.mark.parametrize('layout', LAYOUTS)
def test_pages_have_a_screenshot(layout, page):
    assert _get(f'/site_assets/backtube/versions/{layout}-{page}.jpg', layout).status_code == 200


@pytest.mark.parametrize('path', ['/backtube', '/backtube/about', '/html5_player_template'])
def test_other_pages_do_not(path):
    response = _get(path, '2012')
    assert response.status_code == 200
    assert SCRIPT not in response.get_data(as_text=True)


def test_embedded_player_does_not():
    assert '_layout_overlay' not in app.jinja_env.loader.get_source(app.jinja_env, 'embed.html.j2')[0]


def test_script_is_served():
    assert _get(SCRIPT, '2012').status_code == 200


def test_script_has_only_what_ie8_can_parse():
    source = _get(SCRIPT, '2012').get_data(as_text=True)
    code = re.sub(r"/\*.*?\*/|//[^\n]*|'(?:\\.|[^'\\\n])*'", "''", source, flags=re.S)
    assert not re.search(r'=>|`|\b(?:let|const)\b|,\s*[\]}]|\.(?:delete|default|class|catch|for|in)\b', code)
