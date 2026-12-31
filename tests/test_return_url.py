"""Where the BackTube pages' "Back to YouTube" and version buttons lead. No network, no database."""

import re
from html import escape, unescape

import pytest

from app import app

HOME = '/'


@pytest.mark.parametrize('referrer, target', [
    (None, HOME),
    ('http://localhost/', HOME),
    ('http://localhost/watch?v=abc&list=PL1', '/watch?v=abc&list=PL1'),
    ('http://localhost/results?search_query=a%26b', '/results?search_query=a%26b'),
    ('http://localhost/feed/music', '/feed/music'),
    ('http://localhost/user/caf%C3%A9/videos?page=2', '/user/caf%C3%A9/videos?page=2'),
    ('http://localhost/channel/UC1/', '/channel/UC1/'),
    # Pages that don't use the layout
    ('http://localhost/backtube', HOME),
    ('http://localhost/backtube/stats', HOME),
    ('http://localhost/watch_ajax?action_get_comments=1', HOME),
    ('http://localhost/feeds/api/videos', HOME),
    ('http://localhost/nothing/here', HOME),
    # Other sites, and URLs that would lead to one
    ('http://example.com/watch?v=abc', HOME),
    ('//example.com/watch?v=abc', HOME),
    ('http://localhost//example.com', HOME),
    ('http://[/watch', HOME),
])
def test_buttons_lead_back_to_layout_pages(layout_stats, referrer, target):
    client = app.test_client()
    html = client.get('/backtube', headers={'Referer': referrer} if referrer else {}).get_data(as_text=True)
    assert f'id="bt-back" class="yt-uix-button yt-uix-button-default" href="{escape(target)}"' in html
    assert f'name="next" value="{escape(target)}"' in html

    # The form's value isn't trusted either.
    response = client.post('/backtube', data={'layout': '2010', 'next': referrer or ''})
    assert (response.status_code, response.location) == (303, target)


def test_version_form_without_a_page_opens_the_home_page(layout_stats):
    response = app.test_client().post('/backtube', data={'layout': '2010'})
    assert response.location == HOME


WATCH = '/watch?v=abc&list=PL1'


def _open(client, path, referrer):
    """The page's "Back to YouTube" target."""

    html = client.get(path, headers={'Referer': f'http://localhost{referrer}'}).get_data(as_text=True)
    back = re.search(r'id="bt-back"[^>]* href="([^"]*)"', html).group(1)
    assert f'<ul id="footer-links-primary">\n                    <li><a href="{back}">Return to YouTube</a></li>' in html
    if 'name="next"' in html:
        assert f'name="next" value="{back}"' in html
    return unescape(back)


@pytest.mark.parametrize('data', [{'player': 'html5', 'flash_version': 'default'}, {'reset': 'Reset to defaults'}])
def test_saving_advanced_settings_keeps_the_page(layout_stats, data):
    client = app.test_client()
    assert _open(client, '/backtube', WATCH) == WATCH
    response = client.post('/backtube', data=data, headers={'Referer': 'http://localhost/backtube'})
    assert response.status_code == 303
    # Twice, as the page can be saved again
    assert _open(client, response.location, '/backtube') == WATCH
    assert _open(client, response.location, '/backtube?saved=1') == WATCH


def test_other_backtube_pages_keep_the_page(layout_stats):
    client = app.test_client()
    _open(client, '/backtube', '/user/caf%C3%A9/videos?page=2')
    assert _open(client, '/backtube/about', '/backtube') == '/user/caf%C3%A9/videos?page=2'
    assert _open(client, '/backtube', '/backtube/about') == '/user/caf%C3%A9/videos?page=2'


def test_a_newer_page_replaces_the_saved_one(layout_stats):
    client = app.test_client()
    _open(client, '/backtube', WATCH)
    assert _open(client, '/backtube', HOME) == HOME
    assert _open(client, '/backtube/about', '/backtube') == HOME


@pytest.mark.parametrize('value', ['http://example.com/watch?v=abc', '//example.com/watch', '/nothing/here', ''])
def test_saved_page_is_not_trusted(layout_stats, value):
    client = app.test_client()
    client.set_cookie('backtube_return_url', value, path='/backtube')
    assert _open(client, '/backtube', '/backtube') == HOME
