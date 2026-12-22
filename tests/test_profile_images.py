"""Profile images go through the proxy. No network."""

from dataclasses import replace
from unittest import mock

import pytest

from app import app
from config import config
from helpers import links, proxy

IMAGE = 'https://yt3.googleusercontent.com/abc=s900-c-k-c0x00ffffff-no-rj'


@pytest.mark.parametrize(('url', 'expected'), [
    (IMAGE, '/proxy/' + IMAGE),
    ('https://yt3.ggpht.com/abc=s88', '/proxy/https://yt3.ggpht.com/abc=s88'),
    ('https://doc-0.googleusercontent.com/x', 'https://doc-0.googleusercontent.com/x'),
    ('//i.ytimg.com/vi/x/default.jpg', '//i.ytimg.com/vi/x/default.jpg'),
    ('', ''),
    (None, ''),
])
def test_profile_image_url(url, expected):
    assert links.profile_image_url(url) == expected


def test_original_url_if_the_proxy_may_not_fetch_it():
    for changes in ({'allowed_proxy_hosts': 'ytimg.com'}, {'enable_proxy': False}):
        changed = replace(config, **changes)
        with mock.patch.object(links, 'config', changed), mock.patch.object(proxy, 'config', changed):
            assert links.profile_image_url(IMAGE) == IMAGE


@pytest.mark.parametrize(('status', 'cached'), [(200, True), (206, False), (304, False), (429, False)])
def test_proxy_caches_whole_responses_only(status, cached):
    upstream = mock.Mock(status_code=status, ok=status < 400, content=b'jpeg', headers={'Content-Type': 'image/jpeg'})
    with (
        mock.patch.object(proxy.requests, 'request', return_value=upstream) as fetch,
        mock.patch.object(proxy, '_cached_response', return_value=None),
        mock.patch.object(proxy, '_store_response') as store,
    ):
        response = app.test_client().get('/proxy/' + IMAGE)
    assert response.status_code == status
    assert fetch.call_args.args[1] == IMAGE
    assert store.called is cached
