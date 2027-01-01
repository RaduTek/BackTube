from unittest import mock

import mongomock
import pytest

from helpers import accounts, categoryfeeds, frontpage, movies, player, settings, sources
from helpers.store import db as store_db
from helpers.store import history as history_store
from helpers.store import invites as invites_store
from helpers.store import layouts as layouts_store
from helpers.store import library as library_store
from helpers.store import settings as settings_store
from helpers.store import users as users_store

# The stores that the ``database`` fixture gives an in-memory database
ACCOUNT_STORES = [invites_store, library_store, settings_store, users_store]


@pytest.fixture(autouse=True)
def layout_stats():
    """Keep pages under test from counting in a real database."""

    collection = mock.Mock()
    collection.aggregate.return_value = []
    with mock.patch.object(layouts_store, 'get_collection', return_value=collection):
        yield collection


@pytest.fixture(autouse=True)
def visitor_history():
    """The same for what visitors watched: nothing, unless a test says otherwise."""

    collection = mock.MagicMock()
    with mock.patch.object(history_store, 'get_collection', return_value=collection):
        yield collection


@pytest.fixture(autouse=True)
def no_prefetch(monkeypatch):
    """Keep pages under test from looking videos up on YouTube in the background."""

    monkeypatch.setattr(player, '_client_quality', None)
    with mock.patch.object(sources, 'prefetch') as prefetch:
        yield prefetch


@pytest.fixture(autouse=True)
def frontpage_pool():
    """Keep pages under test from searching YouTube for the home page's videos, and from
    reading those in a real database."""

    with mock.patch.object(frontpage, 'search_pool', return_value=[]) as pool, \
         mock.patch.object(frontpage, 'stored_pool', return_value=([], False)):
        yield pool


@pytest.fixture(autouse=True)
def year_videos():
    """The same for the videos of the categories' pages."""

    with mock.patch.object(categoryfeeds, 'year_videos', return_value=[]) as videos:
        yield videos


@pytest.fixture(autouse=True)
def film_trailers():
    """The same for the trailers of the Movies page: the year's and last month's."""

    with mock.patch.object(movies, 'genre_trailers', return_value=[]) as by_genre, \
         mock.patch.object(movies, 'new_trailers', return_value=[]) as new:
        yield by_genre, new


@pytest.fixture(autouse=True)
def database(monkeypatch):
    """An empty database in memory, for the accounts and everything that belongs to them."""

    memory = mongomock.MongoClient(tz_aware=False)['backtube']

    indexed = set()

    def get_collection(name):
        if name not in indexed:
            indexed.add(name)
            for args, kwargs in store_db._INDEX_SPECS.get(name, []):
                if 'expireAfterSeconds' not in kwargs:
                    memory[name].create_index(*args, **kwargs)
        return memory[name]

    for store in ACCOUNT_STORES:
        monkeypatch.setattr(store, 'get_collection', get_collection)
    monkeypatch.setattr(settings, '_values', {})
    monkeypatch.setattr(settings, '_next_load', 0)
    return memory


@pytest.fixture
def as_admin():
    """Every request comes from an admin."""

    with mock.patch.object(accounts, 'is_admin', return_value=True):
        yield
