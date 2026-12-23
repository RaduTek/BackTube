"""The server's default layout, and cookies naming a layout that doesn't exist. No network, no database."""

from dataclasses import replace
from unittest import mock

import pytest

from app import app
from config import config
from helpers import flags
from pages import home


def _get(path, server='selector', cookie=None):
    client = app.test_client()
    if cookie is not None:
        client.set_cookie('backtube_preferred_version', cookie)
    with mock.patch.object(flags, 'config', replace(config, layout=server)), \
         mock.patch.object(home, '_home_2009', return_value='2009 or 2010'), \
         mock.patch.object(home, '_home_2011', return_value='2011'), \
         mock.patch.object(home, '_home_2012', return_value='2012'):
        return client.get(path)


@pytest.mark.parametrize('server', ['selector', '', 'unknown'])
def test_first_visit_opens_the_switcher(server):
    response = _get('/', server)
    assert (response.status_code, response.location) == (302, '/backtube')


@pytest.mark.parametrize('server, cookie, layout', [
    ('2011', None, '2011'),
    ('selector', '2012', '2012'),
    ('2011', '2012', '2012'),
])
def test_home_page_uses_the_cookie_then_the_server_layout(server, cookie, layout):
    assert _get('/', server, cookie).get_data(as_text=True) == layout


@pytest.mark.parametrize('server', ['selector', '2011'])
@pytest.mark.parametrize('path', [
    '/', '/feed/music', '/results?search_query=a', '/watch?v=abc', '/playlist?list=PL1',
    '/all_comments?v=abc', '/channel/UCx', '/user/x/videos', '/user/x/about', '/user/x/feed',
])
@pytest.mark.parametrize('cookie', ['1999', '', 'selector'])
def test_unknown_cookie_opens_the_switcher(path, server, cookie):
    response = _get(path, server, cookie)
    assert (response.status_code, response.location) == (302, '/backtube')


def test_unknown_cookie_does_not_lock_the_user_out():
    assert _get('/backtube', cookie='1999').status_code == 200
    assert _get('/html5_player_template', cookie='1999').status_code == 200

    response = _get('/?version=2010', cookie='1999')
    assert (response.status_code, response.location) == (303, '/')
    assert 'backtube_preferred_version=2010' in response.headers['Set-Cookie']


@pytest.mark.parametrize('cookie', [None, '1999'])
def test_error_page_falls_back_to_a_known_layout(cookie):
    with mock.patch.object(home, 'get_homepage_categories', return_value=[]):
        assert _get('/nothing/here', cookie=cookie).status_code == 404
