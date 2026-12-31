"""Which channel a user means. YouTube's answers are made up."""

from unittest import mock

import pytest

from helpers import registration

CHANNEL_ID = 'UC' + 'x' * 22


@pytest.mark.parametrize('text, reference', [
    (CHANNEL_ID, CHANNEL_ID),
    (f' https://www.youtube.com/channel/{CHANNEL_ID}/videos ', CHANNEL_ID),
    ('@jawed', '@jawed'),
    ('jawed', 'jawed'),
    ('youtube.com/@jawed', 'https://youtube.com/@jawed'),
    ('https://m.youtube.com/user/jawed', 'https://www.youtube.com/user/jawed'),
    ('https://example.com/@jawed', None),
    ('javascript:alert(1)', None),
    ('', None),
])
def test_references(text, reference):
    data = {'channel': {'channel_name': 'jawed', 'channel_handle': '@jawed', 'thumbnail_url': 'x'}}
    with mock.patch.object(registration, 'resolve_channel_handle', return_value=CHANNEL_ID) as resolve, \
         mock.patch.object(registration, 'get_channel_data', return_value=data):
        channel = registration.find_channel(text)
    if reference is None:
        assert channel is None
        resolve.assert_not_called()
    else:
        resolve.assert_called_once_with(reference)
        assert channel == {'id': CHANNEL_ID, 'name': 'jawed', 'handle': 'jawed', 'thumbnail_url': 'x'}
