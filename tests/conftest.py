from unittest import mock

import pytest

from helpers import categoryfeeds, frontpage, player, sources
from helpers.store import layouts as layouts_store


@pytest.fixture(autouse=True)
def layout_stats():
    """Keep pages under test from counting in a real database."""

    collection = mock.Mock()
    collection.aggregate.return_value = []
    with mock.patch.object(layouts_store, 'get_collection', return_value=collection):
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
