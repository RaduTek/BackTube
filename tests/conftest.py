from unittest import mock

import pytest

from helpers.store import layouts as layouts_store


@pytest.fixture(autouse=True)
def layout_stats():
    """Keep pages under test from counting in a real database."""

    collection = mock.Mock()
    collection.aggregate.return_value = []
    with mock.patch.object(layouts_store, 'get_collection', return_value=collection):
        yield collection
