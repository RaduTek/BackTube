"""Private / removed videos show the error page instead of a 500."""

from unittest import mock

import pytest

from app import app
from helpers.innertube import watch
from helpers.innertube.watch import VideoUnavailableError, check_playability

PRIVATE = {'playabilityStatus': {
    'status': 'LOGIN_REQUIRED',
    'reason': 'Private video',
    'messages': ['This is a private video. Please sign in to verify that you may see it.'],
}}
REMOVED = {'playabilityStatus': {'status': 'ERROR', 'reason': 'This video has been removed by the uploader'}}
AGE_GATE = {'playabilityStatus': {'status': 'LOGIN_REQUIRED', 'reason': 'Sign in to confirm your age'}}


def test_private_video_raises_403():
    with pytest.raises(VideoUnavailableError) as exc:
        check_playability('iCkYw3cRwLo', PRIVATE)
    assert exc.value.code == 403
    assert exc.value.description == 'This video is private.'


def test_removed_video_raises_404_with_reason():
    with pytest.raises(VideoUnavailableError) as exc:
        check_playability('x', REMOVED)
    assert exc.value.code == 404
    assert exc.value.description == 'This video has been removed by the uploader.'


def test_age_restricted_video_raises_403():
    with pytest.raises(VideoUnavailableError) as exc:
        check_playability('HtVdAasjOgU', AGE_GATE)
    assert exc.value.code == 403
    assert exc.value.description == 'This video is age-restricted and may be inappropriate for some users.'


@pytest.mark.parametrize('response', [
    {},
    {'playabilityStatus': {'status': 'OK'}},
    {'playabilityStatus': {'status': 'LIVE_STREAM_OFFLINE', 'reason': 'Premieres in 2 hours'}},
])
def test_other_states_pass(response):
    check_playability('x', response)


def test_watch_page_shows_private_message():
    with mock.patch.object(watch.video_store, 'get', return_value=None), \
         mock.patch.object(watch.client, 'player', return_value=PRIVATE), \
         mock.patch.object(watch.client, 'next') as next_call:
        resp = app.test_client().get('/watch?v=iCkYw3cRwLo&feature=g-logo')

    body = resp.get_data(as_text=True)
    assert resp.status_code == 403
    assert 'This video is private.' in body
    next_call.assert_not_called()  # stops before the watch-next fetch


def _record(**fields):
    from helpers.store.video import VideoRecord
    return VideoRecord(video_id='HtVdAasjOgU', title='T', channel_thumbnail_url='c', **fields)


def test_cached_blocked_video_shows_error_without_fetching():
    rec = _record(playability_status='LOGIN_REQUIRED', playability_reason='Sign in to confirm your age')
    with mock.patch.object(watch.video_store, 'get', return_value=rec), \
         mock.patch.object(watch.video_store, 'is_fresh', return_value=True), \
         mock.patch.object(watch.client, 'player') as player:
        resp = app.test_client().get('/watch?v=HtVdAasjOgU')
    assert resp.status_code == 403
    assert 'age-restricted' in resp.get_data(as_text=True)
    player.assert_not_called()


def test_record_cached_before_check_is_refetched():
    rec = _record()  # no playability_status: written before this check existed
    with mock.patch.object(watch.video_store, 'get', return_value=rec), \
         mock.patch.object(watch.video_store, 'is_fresh', return_value=True), \
         mock.patch.object(watch.video_store, 'merge') as merge, \
         mock.patch.object(watch.client, 'player', return_value=AGE_GATE):
        resp = app.test_client().get('/watch?v=HtVdAasjOgU')
    assert resp.status_code == 403
    merge.assert_called_once_with(
        'HtVdAasjOgU',
        {'playability_status': 'LOGIN_REQUIRED', 'playability_reason': 'Sign in to confirm your age'},
        source='player',
    )
