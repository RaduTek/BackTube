"""Fetching a video's comments (helpers/innertube/watch.py)."""

from unittest import mock

from helpers.innertube import watch


def _continuation(token):
    return {'continuationItemRenderer': {'continuationEndpoint': {'continuationCommand': {'token': token}}}}


WATCH_RESPONSE = {'engagementPanels': [{'engagementPanelSectionListRenderer': {
    'targetId': watch.COMMENTS_PANEL_TARGET_ID,
    'content': {'sectionListRenderer': {'contents': [
        {'itemSectionRenderer': {'contents': [_continuation('first')]}},
    ]}},
}}]}


def _comments_response(comment_id, token):
    return {'onResponseReceivedEndpoints': [{'reloadContinuationItemsCommand': {'continuationItems': [
        {'commentRenderer': {'commentId': comment_id}},
        _continuation(token),
    ]}}]}


def _next(video_id=None, *, continuation=None):
    return {
        None: WATCH_RESPONSE,
        'first': _comments_response('c1', 'second'),
        'second': _comments_response('c2', 'third'),
    }[continuation]


def test_first_page_without_a_token():
    # As when the stored comments went stale but the video's details did not
    with mock.patch.object(watch.client, 'next', side_effect=_next):
        batch = watch._comments_fetch_batch('video')(None)
    assert [c['id'] for c in batch.entries] == ['c1']
    assert batch.continuation_token == 'second'


def test_next_page_with_a_token():
    with mock.patch.object(watch.client, 'next', side_effect=_next) as call:
        batch = watch._comments_fetch_batch('video')('second')
    assert [c['id'] for c in batch.entries] == ['c2']
    assert batch.continuation_token == 'third'
    assert call.call_count == 1


def test_no_comments_when_turned_off():
    with mock.patch.object(watch.client, 'next', return_value={}):
        batch = watch._comments_fetch_batch('video')(None)
    assert batch.entries == []
    assert batch.continuation_token is None
