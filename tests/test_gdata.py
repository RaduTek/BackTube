"""Pure-function tests for the GData serialization layer.

No network or database: ``media``/``player`` lookups are stubbed so these run
anywhere. Covers the three pieces the redesign added/changed: the ``format``
query parsing, the channel-identity fallbacks (the no-UC-id-as-name fix), and
``build_media_contents`` filtering.
"""

from unittest import mock

from app import app
from helpers.gdata import builders, params, streams
from helpers.gdata.identity import gdata_identity


# --- identity: a UC id must never land in a username/name slot -------------

def test_identity_prefers_handle():
    i = gdata_identity(channel_id='UCabc', channel_handle='@cool', channel_name='Cool')
    assert i['username'] == 'cool'      # @ stripped
    assert i['user_ref'] == 'cool'
    assert i['channel_id'] == 'UCabc'


def test_identity_without_handle_uses_display_name_for_username():
    i = gdata_identity(channel_id='UCabc', channel_name='Cool Channel')
    assert i['username'] == 'Cool Channel'   # NEVER the UC id
    assert i['user_ref'] == 'UCabc'          # URL path may use the id (resolver accepts it)


def test_identity_empty_is_safe():
    i = gdata_identity()
    assert i == {
        'channel_id': '', 'channel_handle': '', 'channel_name': '',
        'user_ref': '', 'username': '',
    }


# --- params.requested_formats ----------------------------------------------

def _formats_for(query: str):
    with app.test_request_context(f'/feeds/api/videos{query}'):
        return params.requested_formats()


def test_requested_formats_absent_is_none():
    assert _formats_for('') is None


def test_requested_formats_parses_and_drops_garbage():
    assert _formats_for('?format=18,22,,abc,37') == [18, 22, 37]


def test_requested_formats_empty_param_is_empty_list():
    assert _formats_for('?format=') == []


def test_uploads_sort():
    def sort_for(query: str):
        with app.test_request_context(f'/feeds/api/users/someone/uploads{query}'):
            return params.uploads_sort()

    assert sort_for('') == 'dd'
    assert sort_for('?orderby=published') == 'dd'
    assert sort_for('?orderby=viewCount') == 'p'
    assert sort_for('?orderby=oldest') == 'da'
    assert sort_for('?orderby=bogus') == 'dd'


# --- streams.build_media_contents ------------------------------------------

def test_media_contents_all_when_unfiltered_and_uncached():
    with mock.patch.object(streams.media_store, 'get_formats', return_value=None):
        contents = streams.build_media_contents('vid', None, resolve=False)
    assert [c['quality'] for c in contents] == [
        'hd1080', 'hd720', 'large', 'medium', 'small', 'light',
    ]
    assert [c for c in contents if c['is_default']][0]['quality'] == 'medium'
    assert all(c['url'] == f"/get_video?v=vid&q={c['quality']}" for c in contents)


def test_media_contents_filtered_to_requested_itags():
    with mock.patch.object(streams.media_store, 'get_formats', return_value=None):
        contents = streams.build_media_contents('vid', [18, 22], resolve=False)
    assert sorted(c['yt_format'] for c in contents) == [18, 22]


def test_media_contents_with_live_delivery():
    def urls(query: str) -> list[str]:
        with app.test_request_context(f'/feeds/api/videos{query}'), \
             mock.patch.object(streams.media_store, 'get_formats', return_value=None):
            return [c['url'] for c in streams.build_media_contents('vid', [18])]

    assert urls('?delivery=live') == ['/get_video?v=vid&q=medium&delivery=live']
    assert urls('') == urls('?delivery=bogus') == ['/get_video?v=vid&q=medium']


def test_entry_without_media_contents_keeps_live_delivery():
    with app.test_request_context('/feeds/api/videos?delivery=live'):
        macros = app.jinja_env.get_template('api/_macros.xml.j2').module
        entry = str(macros.video_media_group({'id': 'vid', 'title': 'A'}, 'http://localhost'))
    assert '/get_video?v=vid&amp;q=medium&amp;delivery=live"' in entry


def test_next_page_keeps_live_delivery():
    with app.test_request_context('/feeds/api/videos?q=a&delivery=live'):
        assert 'delivery=live' in params.next_url(1, 20, 100)


def test_media_contents_unknown_itags_yield_nothing():
    with mock.patch.object(streams.media_store, 'get_formats', return_value=None):
        assert streams.build_media_contents('vid', [99999], resolve=False) == []


def test_media_contents_uses_cached_formats_cheaply():
    # Only 137+140 present -> only hd1080 is fully servable; no network call.
    fake = [{'format_id': '137'}, {'format_id': '140'}]
    with mock.patch.object(streams.media_store, 'get_formats', return_value=fake):
        contents = streams.build_media_contents('vid', None, resolve=False)
    assert [c['quality'] for c in contents] == ['hd1080']


# --- builders for the typed search feeds (playlists / channels) ------------

def test_playlist_from_feed_item_maps_identity_and_counts():
    pl = builders.playlist_from_feed_item(
        {
            'type': 'playlist', 'id': 'PL123', 'playlist_id': 'PL123',
            'title': 'Mix', 'description': 'desc',
            'channel_name': 'Cool', 'channel_id': 'UCchan', 'channel_handle': '@cool',
            'video_count': '1,234', 'thumbnail_url': '//t/x.jpg',
        },
        updated='2024-01-01T00:00:00.000Z',
    )
    assert pl['id'] == 'PL123'
    assert pl['video_count'] == 1234          # parsed from "1,234"
    assert pl['user_ref'] == 'cool'           # handle, never the UC id
    assert pl['username'] == 'cool'
    assert pl['channel_id'] == 'UCchan'
    assert pl['updated'] == '2024-01-01T00:00:00.000Z'


def test_channel_from_feed_item_falls_back_to_title_and_id():
    # A channel search entry whose only identity is the id + display title.
    ch = builders.channel_from_feed_item(
        {
            'type': 'channel', 'id': 'UCabc', 'title': 'Some Channel',
            'url': '/channel/UCabc', 'description': 'about', 'video_count': '7',
        },
        updated='2024-01-01T00:00:00.000Z',
    )
    assert ch['channel_id'] == 'UCabc'
    assert ch['channel_name'] == 'Some Channel'
    assert ch['username'] == 'Some Channel'   # NEVER the UC id
    assert ch['user_ref'] == 'UCabc'          # path segment may use the id
    assert ch['video_count'] == 7
    assert ch['subscriber_count'] == 0        # search carries no stats


def test_channel_from_feed_item_prefers_handle():
    ch = builders.channel_from_feed_item(
        {
            'type': 'channel', 'id': 'UCabc', 'channel_id': 'UCabc',
            'channel_handle': '@somechan', 'channel_name': 'Some Channel',
        },
    )
    assert ch['user_ref'] == 'somechan'
    assert ch['username'] == 'somechan'


# --- /youtube/accounts device-registration stubs -----------------------------

def test_register_device_get_and_post():
    c = app.test_client()
    for resp in (c.get('/youtube/accounts/registerDevice'),
                 c.post('/youtube/accounts/registerDevice')):
        assert resp.status_code == 200
        assert resp.mimetype == 'text/plain'
        lines = resp.get_data(as_text=True).split('\n')
        assert lines[0].startswith('DeviceId=') and len(lines[0]) == len('DeviceId=') + 7
        assert lines[1].startswith('DeviceKey=')


def test_apple_login_steps():
    c = app.test_client()
    one = c.post('/youtube/accounts/applelogin1').get_data(as_text=True)
    assert one.startswith('r2=') and '\nhmackr2=' in one
    two = c.post('/youtube/accounts/applelogin2').get_data(as_text=True)
    assert two.startswith('Auth=')
    assert c.get('/youtube/accounts/applelogin1').status_code == 405


# --- redirected feeds ------------------------------------------------------

def test_redirected_feeds_keep_the_query_string():
    client = app.test_client()
    target = '/feeds/api/standardfeeds/recently_featured'
    for feed in ('recommendations', 'newsubscriptionvideos'):
        url = f'/feeds/api/users/default/{feed}'
        query = '?format=18,22&start-index=26&delivery=live'
        assert client.get(url + query).location == target + query
        assert client.get(url).location == target
