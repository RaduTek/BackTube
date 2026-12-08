"""Tests for the integrated InnerTube client (helpers.innertube.api).

No network: ``requests.Session.post`` is stubbed with canned responses.
"""

from unittest import mock

import pytest
import requests

from helpers.innertube.api import (
    MUSIC_PROFILE,
    WEB_PROFILE,
    InnerTubeClient,
    MusicClient,
    RequestError,
    ResponseError,
)


def _response(data=None, status=200, content_type='application/json; charset=UTF-8', text=None):
    resp = mock.Mock()
    resp.status_code = status
    resp.reason = 'OK' if status < 400 else 'Error'
    resp.headers = {'Content-Type': content_type}
    if text is not None:
        resp.json.side_effect = ValueError('no json')
    else:
        resp.json.return_value = data if data is not None else {}
    return resp


def _patch_post(*responses):
    return mock.patch.object(requests.Session, 'post', side_effect=list(responses))


def test_web_request_shape():
    client = InnerTubeClient(WEB_PROFILE)
    with _patch_post(_response({'contents': {}})) as post:
        client.browse('UCabc')

    url = post.call_args.args[0]
    kwargs = post.call_args.kwargs
    assert url == 'https://www.youtube.com/youtubei/v1/browse'
    assert kwargs['params']['prettyPrint'] == 'false'
    ctx = kwargs['json']['context']['client']
    assert ctx['clientName'] == 'WEB'
    assert ctx['clientVersion'] == WEB_PROFILE.client_version
    assert kwargs['json']['browseId'] == 'UCabc'
    assert kwargs['headers']['X-YouTube-Client-Name'] == '1'
    assert kwargs['headers']['X-YouTube-Client-Version'] == WEB_PROFILE.client_version
    assert kwargs['headers']['Origin'] == 'https://www.youtube.com'


def test_music_request_shape():
    client = MusicClient(MUSIC_PROFILE)
    with _patch_post(_response({}), _response({})) as post:
        client.search('daft punk')
        client.get_search_suggestions('daft')

    first, second = post.call_args_list
    assert first.args[0] == 'https://music.youtube.com/youtubei/v1/search'
    assert first.kwargs['json']['context']['client']['clientName'] == 'WEB_REMIX'
    assert first.kwargs['headers']['X-YouTube-Client-Name'] == '67'
    assert second.args[0] == 'https://music.youtube.com/youtubei/v1/music/get_search_suggestions'
    assert second.kwargs['json']['input'] == 'daft'


def test_none_fields_omitted_and_response_context_stripped():
    client = InnerTubeClient(WEB_PROFILE)
    with _patch_post(_response({'responseContext': {}, 'ok': 1})) as post:
        data = client.next('vid123')

    body = post.call_args.kwargs['json']
    assert body['videoId'] == 'vid123'
    for key in ('playlistId', 'params', 'playlistIndex', 'continuation'):
        assert key not in body
    assert data == {'ok': 1}


def test_visitor_data_is_propagated():
    client = InnerTubeClient(WEB_PROFILE)
    first = _response({'responseContext': {'visitorData': 'VISITOR123'}})
    with _patch_post(first, _response({})) as post:
        client.player('vid')
        client.player('vid')

    assert 'X-Goog-Visitor-Id' not in post.call_args_list[0].kwargs['headers']
    second = post.call_args_list[1].kwargs
    assert second['headers']['X-Goog-Visitor-Id'] == 'VISITOR123'
    assert second['json']['context']['client']['visitorData'] == 'VISITOR123'


def test_error_payload_raises_request_error():
    client = InnerTubeClient(WEB_PROFILE)
    err = {'error': {'code': 404, 'message': 'Requested entity was not found.', 'status': 'NOT_FOUND'}}
    with _patch_post(_response(err, status=404)):
        with pytest.raises(RequestError) as info:
            client.resolve_url('https://www.youtube.com/@nope')

    assert info.value.code == 404
    assert info.value.status == 'NOT_FOUND'
    assert 'Not Found' in str(info.value)


def test_non_json_raises_response_error():
    client = InnerTubeClient(WEB_PROFILE)
    with _patch_post(_response(content_type='text/html', text='<html>')):
        with pytest.raises(ResponseError):
            client.browse('UCabc')


def test_transport_failure_raises_response_error():
    client = InnerTubeClient(WEB_PROFILE)
    with _patch_post(requests.Timeout('timed out')):
        with pytest.raises(ResponseError):
            client.search('x')
