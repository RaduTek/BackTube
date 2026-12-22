"""Watch page loads and version switcher choices per layout. No network, no database."""

from datetime import datetime, timezone
from unittest import mock

import pytest
from werkzeug.exceptions import NotFound

from app import app
from helpers.store import layouts as layouts_store
from pages import watch

NOW = datetime(2026, 12, 21, 15, 0, tzinfo=timezone.utc)


def _client(layout=None):
    client = app.test_client()
    if layout:
        client.set_cookie('backtube_preferred_version', layout)
    return client


@pytest.fixture
def watch_data():
    """Stand-ins for everything the watch page fetches and renders."""

    with mock.patch.multiple(
        watch,
        get_watch_data=mock.DEFAULT,
        get_watch_related=mock.DEFAULT,
        get_watch_comments=mock.DEFAULT,
        get_player_data=mock.DEFAULT,
        _get_pager_for_comments=mock.DEFAULT,
        render_template=mock.Mock(return_value='page'),
    ) as mocks:
        mocks['get_watch_related'].return_value = {'related': []}
        yield mocks


def test_counts_go_in_day_buckets(layout_stats):
    layouts_store.record_view('2010', now=NOW)
    layouts_store.record_selection('2010', now=NOW)
    on_insert = {'layout': '2010', 'day': '2026-12-21'}
    assert layout_stats.update_one.call_args_list == [
        mock.call({'_id': '2010:2026-12-21'}, {'$inc': {counter: 1}, '$setOnInsert': on_insert}, upsert=True)
        for counter in ('views', 'selections')
    ]


def test_unknown_layout_is_not_counted(layout_stats):
    layouts_store.record_view('1999')
    layout_stats.update_one.assert_not_called()


def test_store_failures_are_swallowed(layout_stats):
    layout_stats.update_one.side_effect = RuntimeError('mongo down')
    layout_stats.aggregate.side_effect = RuntimeError('mongo down')
    layouts_store.record_view('2010')
    assert [row['views_all'] for row in layouts_store.popularity()] == [0, 0, 0, 0, 0]


def test_popularity_lists_every_layout_most_viewed_first(layout_stats):
    layout_stats.aggregate.return_value = [
        {'_id': '2012', 'views_all': 1, 'views_week': 1, 'selections_all': 0, 'selections_week': 0},
        {'_id': '2009', 'views_all': 3, 'views_week': 0, 'selections_all': 2, 'selections_week': 1},
    ]
    rows = layouts_store.popularity(now=NOW)
    assert [(row['layout'], row['views_all'], row['share']) for row in rows] == [
        ('2009', 3, 75), ('2012', 1, 25), ('2010', 0, 0), ('2011', 0, 0), ('2013', 0, 0)]


@pytest.mark.parametrize('cookie, counted', [(None, '2012'), ('2009', '2009')])
def test_watch_page_counts_its_layout(watch_data, cookie, counted):
    with mock.patch.object(layouts_store, 'record_view') as record:
        assert _client(cookie).get('/watch?v=abc').status_code == 200
    record.assert_called_once_with(counted)


def test_watch_page_does_not_count_head_or_errors(watch_data):
    with mock.patch.object(layouts_store, 'record_view') as record:
        _client().head('/watch?v=abc')
        watch_data['get_watch_data'].side_effect = NotFound()
        assert _client().get('/watch?v=abc').status_code == 404
    record.assert_not_called()


@pytest.mark.parametrize('cookie, choice, counted', [
    (None, '2012', True),  # a first choice counts, even of the default
    ('2012', '2010', True),
    ('2010', '2010', False),  # "Go to 2010"
])
def test_switcher_counts_new_choices(cookie, choice, counted):
    with mock.patch.object(layouts_store, 'record_selection') as record:
        assert _client(cookie).post('/backtube', data={'layout': choice}).status_code == 303
    assert record.call_args_list == ([mock.call(choice)] if counted else [])


def test_other_settings_and_links_are_not_selections():
    with mock.patch.object(layouts_store, 'record_selection') as record:
        _client().post('/backtube', data={'layout': '1999'})
        _client().post('/backtube', data={'player': 'flash', 'flash_version': '2010'})
        _client().get('/?version=2010')
    record.assert_not_called()
