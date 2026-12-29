from unittest import mock

import pytest

from helpers import player, sources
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
