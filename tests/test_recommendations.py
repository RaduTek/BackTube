"""Recommendations from what a visitor watched, and their settings. No database."""

import dataclasses
import re
from datetime import datetime, timedelta, timezone
from unittest import mock

import pytest

from app import app
from config import config
from helpers import recommendations, viewcount
from helpers.store import feed as feed_store, feed_resolve, history, video as video_store
from pages import backtube as backtube_pages

NOW = datetime(2026, 12, 21, 15, 0, tzinfo=timezone.utc)
VISITOR = 'visitor-0123456789'


def _client(**cookies):
    client = app.test_client()
    for name, value in {'visitor': VISITOR, **cookies}.items():
        client.set_cookie(f'backtube_{name}', value)
    return client


@pytest.fixture
def library():
    """Two watched videos ("w1" the latest) and what is related to them."""

    related = {'w1': ['w2', 'both', *(f'a{n}' for n in range(12))],
               'w2': ['old', *(f'b{n}' for n in range(5)), 'both']}
    entries = [
        {'feed_id': f'{source}:related', 'position': position, 'id': video_id, 'type': 'video'}
        for source, ids in related.items() for position, video_id in enumerate(ids)
    ]
    channels = {}

    def records(ids):
        return {i: video_store._to_record({
            '_id': i, 'title': f'Title {i}', 'channel_id': channels.get(i, f'UC{i}'),
            'channel_name': 'Someone'}) for i in ids}

    with mock.patch.object(history, 'watched', return_value=['w1', 'w2']) as watched, \
         mock.patch.object(feed_store, 'get_first_entries', return_value=entries), \
         mock.patch.object(feed_resolve.video_store, 'get_many', side_effect=records):
        yield watched, channels


def _recommended(now=NOW, **cookies):
    cookie = '; '.join(f'backtube_{k}={v}' for k, v in {'visitor': VISITOR, **cookies}.items())
    with app.test_request_context('/', headers={'Cookie': cookie}):
        return [video['id'] for video in recommendations.get_recommendations(now=now)]


# --- ranking ----------------------------------------------------------------------

def test_rank_prefers_shared_recent_and_early_videos(monkeypatch):
    monkeypatch.setattr(recommendations, 'JITTER', 0)
    related = {'new': [(0, 'n0'), (5, 'shared')], 'old': [(0, 'o0'), (1, 'new'), (5, 'shared')]}
    assert recommendations.rank(['new', 'old'], related, '') == ['shared', 'n0', 'o0']


def test_recommendations_leave_out_watched_videos(library):
    watched, _ = library
    watched.return_value = ['w1', 'w2'] + [f'x{n}' for n in range(recommendations.WATCHED_COUNT)] + ['old']
    ids = _recommended()
    assert len(ids) == recommendations.MIN_VIDEOS
    assert 'both' in ids
    assert not {'w1', 'w2', 'old'} & set(ids)


def test_recommendations_only_change_with_the_hour(library):
    assert _recommended() == _recommended(NOW + timedelta(minutes=59))
    assert len({tuple(_recommended(NOW + timedelta(hours=n))) for n in range(5)}) > 1


def test_recommendations_limit_channels(library):
    _, channels = library
    channels.update({f'a{n}': 'UCsame' for n in range(12)})
    ids = _recommended()
    assert sum(channels.get(i) == 'UCsame' for i in ids) <= recommendations.MAX_PER_CHANNEL
    channels.update({f'b{n}': 'UCsame' for n in range(5)})
    assert _recommended() == []  # too few left


def test_no_recommendations_without_history_or_when_off(library):
    watched, _ = library
    assert _recommended(recommendations='false') == []
    watched.return_value = []
    assert _recommended() == []


# --- history ----------------------------------------------------------------------

def test_history_store(visitor_history):
    history.record(VISITOR, 'abc', NOW)
    query, update = visitor_history.update_one.call_args.args
    assert query == {'_id': f'{VISITOR}:abc'}
    assert update['$set']['watched_at'] == NOW
    assert update['$set']['expires_at'] > NOW

    visitor_history.find.return_value.sort.return_value.limit.return_value = [{'video_id': 'b'}, {'video_id': 'a'}]
    assert history.watched(VISITOR) == ['b', 'a']


def test_history_failures_are_swallowed(visitor_history):
    for method in ('update_one', 'find', 'delete_many'):
        getattr(visitor_history, method).side_effect = RuntimeError('mongo down')
    history.record(VISITOR, 'abc')
    assert history.watched(VISITOR) == []
    assert not history.clear(VISITOR)


@pytest.mark.parametrize('counted, cookies, recorded', [
    (True, {}, True),
    (False, {}, False),
    (True, {'recommendations': 'false'}, False),
    (True, {'visitor': ''}, False),  # an API client
])
def test_media_route_records_counted_views(visitor_history, counted, cookies, recorded):
    import sys
    live = lambda _: app.response_class(b'x')
    with mock.patch.object(viewcount, 'count_view', return_value=counted), \
         mock.patch.object(sys.modules['app'].player, 'live_media_response', side_effect=live):
        assert _client(**cookies).get('/media/abc123/video_medium.mp4').status_code == 200
    assert visitor_history.update_one.called is recorded
    if recorded:
        assert visitor_history.update_one.call_args.args[0] == {'_id': f'{VISITOR}:abc123'}


# --- pages ------------------------------------------------------------------------

@pytest.mark.parametrize('layout', ['2009', '2010', '2011'])
def test_home_page_module(library, layout):
    body = _client(preferred_version=layout).get('/').get_data(as_text=True)
    assert body.count('Recommended for You') == 1
    first = 'Most Popular' if layout == '2011' else 'Videos Being Watched Now'
    assert body.index('Recommended for You') < body.index(first)
    body = _client(preferred_version=layout, recommendations='false').get('/').get_data(as_text=True)
    assert 'Recommended for You' not in body


def _selected_2012(body):
    return re.findall(r'class="guide-item selected" data-feed-name="(\w+)"', body)


def _selected_2013(body):
    return re.findall(r'guide-item-selected"[^>]*data-channel-id="(\w+)"', body)


def test_2012_guide_opens_with_recommendations(library):
    client = _client(preferred_version='2012')
    body = client.get('/').get_data(as_text=True)
    assert _selected_2012(body) == ['recommended']
    assert 'id="feed-system-recommended"' in body and 'Title both' in body
    assert 'data-feed-name="youtube"' in body  # still in the guide

    feed = client.get('/guide_ajax?action_load_system_feed=1&feed_name=recommended').get_json()['feed_html']
    assert 'Title both' in feed

    client.set_cookie('backtube_recommendations', 'false')
    body = client.get('/').get_data(as_text=True)
    assert _selected_2012(body) == ['youtube']
    assert 'id="feed-system-youtube"' in body and 'data-feed-name="recommended"' not in body


def test_2013_guide_opens_with_recommendations(library):
    client = _client(preferred_version='2013')
    body = client.get('/').get_data(as_text=True)
    assert _selected_2013(body) == ['recommended']
    assert 'Title both' in body
    assert re.search(r'href="/feed/youtube"[^>]*data-channel-id="youtube"', body)

    body = client.get('/feed/youtube').get_data(as_text=True)
    assert _selected_2013(body) == ['youtube']
    assert 'Title both' not in body and 'data-channel-id="recommended"' in body

    client.set_cookie('backtube_recommendations', 'false')
    body = client.get('/').get_data(as_text=True)
    assert _selected_2013(body) == ['youtube']
    assert 'data-channel-id="recommended"' not in body


@pytest.mark.parametrize('path', ['2012/guide/recommended.png', '2012/guide/recommended-header.png',
                                  '2013/guide/recommended.png'])
def test_guide_icons_are_served(path):
    assert app.test_client().get(f'/site_assets/{path}').status_code == 200


CHECKED = 'name="recommendations" value="true" checked'


def test_setting_is_saved_and_reset():
    client = _client()
    assert CHECKED in client.get('/backtube').get_data(as_text=True)

    response = client.post('/backtube', data={'form': 'recommendations'})
    assert response.status_code == 303
    assert client.get_cookie('backtube_recommendations').value == 'false'
    body = client.get(response.location).get_data(as_text=True)
    assert CHECKED not in body and 'Settings saved.' in body
    # The advanced settings stay collapsed
    assert "+= ' yt-uix-expander-collapsed'" in body

    client.post('/backtube', data={'form': 'recommendations', 'recommendations': 'true'})
    assert client.get_cookie('backtube_recommendations').value == 'true'

    client.set_cookie('backtube_preferred_player', 'flash')
    response = client.post('/backtube', data={'form': 'recommendations', 'reset': 'Reset to defaults'})
    assert client.get_cookie('backtube_recommendations') is None
    assert client.get_cookie('backtube_preferred_player').value == 'flash'
    assert 'Settings reset to defaults.' in client.get(response.location).get_data(as_text=True)


def test_clear_history(visitor_history):
    client = _client(recommendations='true')
    data = {'form': 'recommendations', 'clear_history': 'Clear watch history'}
    response = client.post('/backtube', data=data)
    visitor_history.delete_many.assert_called_once_with({'visitor': VISITOR})
    assert client.get_cookie('backtube_recommendations').value == 'true'
    assert 'Watch history cleared.' in client.get(response.location).get_data(as_text=True)

    visitor_history.delete_many.side_effect = RuntimeError('mongo down')
    assert 'failed' in client.post('/backtube', data=data).location


def test_server_can_turn_recommendations_off(library, monkeypatch):
    off = dataclasses.replace(config, recommendations=False)
    monkeypatch.setattr(recommendations, 'config', off)
    monkeypatch.setattr(backtube_pages, 'config', off)
    assert _recommended() == []
    assert 'bt-recommendations"' not in _client().get('/backtube').get_data(as_text=True)
