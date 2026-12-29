from datetime import timedelta
from unittest import mock

import pytest

from helpers.innertube import channel
from helpers.innertube.api import InnerTubeError
from helpers.store import base as store_base, feed as feed_store


def response(*titles, selected='Home', playlists=()):
    tabs = []
    for title in titles:
        tab = {
            'title': title,
            'selected': title == selected,
            'endpoint': {'browseEndpoint': {'params': f'{title}-params'}},
        }
        if title == selected:
            tab['content'] = {'sectionListRenderer': {'contents': [
                {'itemSectionRenderer': {'contents': [{'gridRenderer': {'items': [
                    {'gridPlaylistRenderer': {'playlistId': p, 'title': {'simpleText': p}}}
                    for p in playlists
                ]}}]}}
            ]}}
        tabs.append({'tabRenderer': tab})
    return {'contents': {'twoColumnBrowseResultsRenderer': {'tabs': tabs}}}


EMPTY = response('Home')
HOME = response('Home', 'Playlists')
PLAYLISTS = response('Home', 'Playlists', selected='Playlists', playlists=['PLb', 'PLa'])


def fetch(*responses):
    with mock.patch.object(channel.client, 'browse', side_effect=responses) as browse:
        return channel.get_channel_playlists_innertube('UC1'), browse


def test_retries_when_youtube_returns_the_home_tab():
    playlists, browse = fetch(HOME, EMPTY, HOME, PLAYLISTS)
    assert [p['id'] for p in playlists] == ['PLa', 'PLb']
    assert browse.call_args.kwargs['params'] == 'Playlists-params'


def test_opens_the_playlists_tab_of_a_channel_that_looks_empty():
    playlists, browse = fetch(EMPTY, PLAYLISTS)
    assert len(playlists) == 2
    assert browse.call_args.kwargs['params'] == channel.CHANNEL_PLAYLISTS_PARAMS


def test_channel_with_other_tabs_has_no_playlists():
    playlists, browse = fetch(response('Home', 'Videos'))
    assert playlists == []
    assert browse.call_count == 1


def test_raises_when_every_attempt_fails():
    with pytest.raises(InnerTubeError):
        fetch(HOME, *[EMPTY] * channel.CHANNEL_PLAYLISTS_ATTEMPTS)


@pytest.fixture
def stale_feed():
    doc = {
        '_id': 'f',
        'loaded_count': 1,
        'total_entries': 1,
        'updated_at': store_base.now() - timedelta(hours=2),
    }
    with mock.patch.object(feed_store, 'get_feed_doc', return_value=doc), \
            mock.patch.object(feed_store, 'get_collection') as get_collection:
        yield get_collection.return_value


def test_failed_refresh_keeps_stored_entries(stale_feed):
    failing = mock.Mock(side_effect=InnerTubeError('nope'))
    doc = feed_store.ensure('f', 'channel_playlists', 10, failing, ttl_minutes=30)
    assert doc['total_entries'] == 1
    stale_feed.delete_many.assert_not_called()
    stale_feed.update_one.assert_not_called()


def test_successful_refresh_replaces_stored_entries(stale_feed):
    batch = feed_store.Batch(entries=[{'id': 'new'}], total_entries=1)
    feed_store.ensure('f', 'channel_playlists', 10, lambda token: batch, ttl_minutes=30)
    stale_feed.delete_many.assert_called_once_with({'feed_id': 'f'})
    calls = [c[0] for c in stale_feed.method_calls]
    assert calls.index('delete_many') < calls.index('bulk_write')
