"""The Flash players: FLV streams, player arguments and /get_video_info."""

import dataclasses
import shutil
import struct
import subprocess
from unittest import mock
from urllib.parse import parse_qs, parse_qsl

import pytest
from werkzeug.exceptions import Forbidden

from flask import request

from app import app
from config import config
from helpers import flash, flv, player
from pages import watch

needs_ffmpeg = pytest.mark.skipif(not shutil.which('ffmpeg'), reason='ffmpeg is not installed')


def tags(data):
    """(type, milliseconds, body) of each tag in an FLV; fails on a malformed one."""

    assert data[:3] == b'FLV'
    position = 13
    while position < len(data):
        size = int.from_bytes(data[position + 1:position + 4], 'big')
        time = data[position + 7] << 24 | int.from_bytes(data[position + 4:position + 7], 'big')
        end = position + 11 + size
        assert int.from_bytes(data[end:end + 4], 'big') == 11 + size
        yield data[position], time, data[position + 11:end]
        position = end + 4


@pytest.fixture(scope='module')
def sample(tmp_path_factory):
    """Six seconds of video with a keyframe every second."""

    path = tmp_path_factory.mktemp('media') / 'video_medium.mp4'
    subprocess.run([
        'ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc=size=64x36:rate=10:duration=6',
        '-f', 'lavfi', '-i', 'sine=duration=6', '-c:v', 'libx264', '-g', '10', '-bf', '0',
        '-pix_fmt', 'yuv420p', '-c:a', 'aac', str(path),
    ], check=True)
    return path


# --- FLV --------------------------------------------------------------------------

@needs_ffmpeg
def test_ensure_remuxes_once(sample):
    first = flv.ensure(sample)
    made = first.stat().st_mtime_ns
    assert first.name == 'video_medium.flv'
    assert flv.ensure(sample).stat().st_mtime_ns == made
    assert not list(sample.parent.glob('*.part'))


def test_ensure_reports_bad_input(tmp_path):
    bad = tmp_path / 'video_medium.mp4'
    bad.write_bytes(b'not a video')
    with pytest.raises(flv.FlvError):
        flv.ensure(bad)
    assert list(tmp_path.iterdir()) == [bad]


@needs_ffmpeg
@pytest.mark.parametrize('begin, start', [(2500, 2000), (3100, 3000), (99_000, 5000)])
def test_open_at_starts_at_the_keyframe_before(sample, begin, start):
    length, chunks = flv.open_at(flv.ensure(sample), begin)
    data = b''.join(chunks)
    assert len(data) == length

    script, *rest = tags(data)
    assert script[0] == 18
    assert b'requiresTimeOffset\x01\x01' in script[2]
    # AMF0 number: type 0, then a big-endian double. ffmpeg delays the video by the
    # AAC encoder's priming samples (23 ms here).
    value = script[2].split(b'starttime\x00')[1][:8]
    assert struct.unpack('>d', value)[0] == pytest.approx(start / 1000, abs=0.05)

    frames = [(kind, time, body) for kind, time, body in rest if body[1] == 1]
    kind, time, body = next(frame for frame in frames if frame[0] == 9)
    assert (time, body[0] >> 4) == (0, 1)
    assert max(time for _, time, _ in frames) <= 6100 - start


def test_idr_detection():
    def frame(*kinds):
        return b''.join(b'\0\0\0\x02' + bytes([0x60 | kind, 0]) for kind in kinds)

    idr, open_gop = frame(6, 5), frame(6, 1)
    assert flv._has_idr(idr, 0, len(idr), 4)
    assert not flv._has_idr(open_gop, 0, len(open_gop), 4)


# --- /get_video -------------------------------------------------------------------

@pytest.fixture
def cached(sample, tmp_path, monkeypatch):
    folder = tmp_path / 'media' / 'abc'
    folder.mkdir(parents=True)
    shutil.copy(sample, folder)
    monkeypatch.setattr(player, 'config', dataclasses.replace(config, cache_dir=str(tmp_path)))


@needs_ffmpeg
def test_video_response_containers(cached):
    def respond(query):
        with app.test_request_context(f'/get_video?v=abc&{query}'):
            return player._video_response('abc', 'video_medium.mp4', request.args)

    assert respond('').location == '/media/abc/video_medium.mp4'
    assert respond('container=flv').location == '/media/abc/video_medium.flv'
    assert respond('container=flv&begin=0').location == '/media/abc/video_medium.flv'

    sliced = respond('container=flv&begin=2500')
    assert (sliced.status_code, sliced.mimetype) == (200, 'video/x-flv')
    assert sliced.content_length == len(b''.join(sliced.response))


# --- player arguments ---------------------------------------------------------------

@pytest.mark.parametrize('configured, query, expected', [
    ('html5', '', False),
    ('html5', '?player=flash', True),
    ('flash', '', True),
    ('flash', '?player=html5', False),
    ('flash', '?player=other', True),
    ('html5', '?player=flash-2010', True),
    ('html5', '?player=flash-1999', False),
])
def test_wants_flash(configured, query, expected):
    with mock.patch.object(flash, 'config', dataclasses.replace(config, player=configured)), \
         app.test_request_context(f'/watch{query}'):
        assert flash.wants_flash() is expected


@pytest.mark.parametrize('query, layout, version', [
    ('?player=flash', '2011', '2011'),
    ('?player=flash', '2012', '2012'),
    ('?player=flash', None, '2012'),
    ('?player=flash', 'unknown', '2012'),
    ('?player=flash-2010', '2011', '2010'),
    ('?player=flash-2009', '2011', '2009'),
    ('?player=flash-2013', None, '2013'),
    ('', '2011', '2011'),  # the fallback of the HTML5 player
])
def test_swf_url(query, layout, version):
    headers = {'Cookie': f'backtube_preferred_version={layout}'} if layout else {}
    with app.test_request_context(f'/watch{query}', headers=headers):
        url = flash.swf_url()
    assert url == flash.SWF_URLS[version]
    assert f'/{version}/' in url
    response = app.test_client().get(url)
    assert response.status_code == 200
    assert response.data[:3] == b'CWS'


@pytest.mark.parametrize('configured, query, cookie, expected', [
    ('html5', '', 'flash', True),
    ('flash', '', 'html5', False),
    ('flash', '', 'auto', True),
    ('html5', '', 'auto', False),
    ('flash', '', 'other', True),
    ('html5', '?player=html5', 'flash', False),
])
def test_wants_flash_follows_the_users_setting(configured, query, cookie, expected):
    with mock.patch.object(flash, 'config', dataclasses.replace(config, player=configured)), \
         app.test_request_context(f'/watch{query}', headers={'Cookie': f'backtube_preferred_player={cookie}'}):
        assert flash.wants_flash() is expected


@pytest.mark.parametrize('configured, expected', [
    ('html5', 'html5'), ('flash', 'flash'), ('flash-2010', 'flash'), ('other', 'html5'),
])
def test_default_player(configured, expected):
    with mock.patch.object(flash, 'config', dataclasses.replace(config, player=configured)):
        assert flash.default_player() == expected


@pytest.mark.parametrize('cookie, version', [('auto', '2010'), ('flash', '2011')])
def test_server_version_applies_unless_the_user_chose_flash(cookie, version):
    headers = {'Cookie': f'backtube_preferred_player={cookie}; backtube_preferred_version=2011'}
    with mock.patch.object(flash, 'config', dataclasses.replace(config, player='flash-2010')), \
         app.test_request_context('/watch', headers=headers):
        assert flash.swf_url() == flash.SWF_URLS[version]


@pytest.mark.parametrize('configured, query, setting, layout, version', [
    ('html5', '', 'default', '2011', '2011'),
    ('html5', '', '2013', '2011', '2013'),
    ('html5', '', 'other', '2011', '2011'),
    ('flash-2010', '', '2013', '2011', '2013'),
    ('flash-2010', '', 'default', '2011', '2010'),
    ('html5', '?player=flash-2010', '2013', '2011', '2010'),
    ('html5', '?player=flash', '2013', '2011', '2013'),
])
def test_swf_follows_the_flash_version_setting(configured, query, setting, layout, version):
    cookies = f'backtube_preferred_flash_version={setting}; backtube_preferred_version={layout}'
    with mock.patch.object(flash, 'config', dataclasses.replace(config, player=configured)), \
         app.test_request_context(f'/watch{query}', headers={'Cookie': cookies}):
        assert flash.swf_url() == flash.SWF_URLS[version]


def test_stream_args_use_the_servers_own_urls():
    with app.test_request_context('/watch', base_url='http://tube.lan:8080'):
        args = flash.stream_args('abc', ['medium', 'hd720', 'light'])
    assert args['fmt_list'] == '22/1280x720/9/0/115,34/640x360/9/0/115'
    streams = [dict(parse_qsl(part)) for part in args['url_encoded_fmt_stream_map'].split(',')]
    assert [stream['itag'] for stream in streams] == ['22', '34']
    assert streams[1]['url'] == 'http://tube.lan:8080/get_video?v=abc&q=medium&container=flv'
    # 2010 and 2011 split this at "," and "|"
    old_streams = [part.split('|') for part in args['fmt_stream_map'].split(',')]
    assert old_streams == [[stream['itag'], stream['url'], '', ''] for stream in streams]
    # 2009 has its own lists, and takes a bitrate other than zero for "large"
    assert args['fmt_map'] == '22/0/9/0/115,34/0/9/0/115'
    streams_2009 = [part.split('|') for part in args['fmt_url_map'].split(',')]
    assert streams_2009 == [[stream['itag'], stream['url']] for stream in streams]


@pytest.mark.parametrize('layout', ['2009', '2010', '2011', '2012', '2013'])
@pytest.mark.parametrize('use_flash', [False, True])
def test_player_data_offers_flash_as_the_fallback(use_flash, layout):
    with mock.patch.object(player, 'get_media_formats', return_value=[
             {'format_id': '134'}, {'format_id': '140'}]), \
         app.test_request_context('/watch', base_url='http://tube.lan:8080',
                                  headers={'Cookie': f'backtube_preferred_version={layout}'}):
        data = player.get_player_data('abc', player_args={'list': 'PL1'}, use_flash=use_flash)
        page = app.jinja_env.get_template(f'{layout}/_macros.html.j2').module.player_js(data)

    flash_config = data['player_config' if use_flash else 'fallback_config']
    assert flash_config['url'] == flash.SWF_URLS[layout]
    assert flash_config['html5'] is False
    # The 2013 stylesheet sizes the player
    assert ('width' in flash_config['attrs']) is (layout != '2013')
    assert flash_config['args']['fmt_list'] == '34/640x360/9/0/115'
    assert flash_config['args']['list'] == 'PL1'
    assert not set(flash.MODULE_ARGS) & set(flash_config['args'])
    assert ('canPlayType' in page) is not use_flash
    if use_flash:
        assert data['fallback_config'] is None
    else:
        assert data['player_config']['html5'] is True
        assert 'container=flv' not in data['player_config']['args']['url_encoded_fmt_stream_map']


@pytest.mark.parametrize(('url', 'ssl'), [('http://localhost', '0'), ('https://localhost', '1')])
def test_player_links_keep_the_protocol(url, ssl):
    with app.test_request_context('/watch', base_url=url), \
         mock.patch.object(player, 'get_media_formats', return_value=[]):
        data = player.get_player_data('abc')
    assert data['player_config']['args']['ssl'] == ssl
    assert data['fallback_config']['args']['ssl'] == ssl


# --- /get_video_info ----------------------------------------------------------------

def test_get_video_info():
    video = {'title': 'A & B', 'channel_name': 'Someone', 'duration': '1:05'}
    with mock.patch.object(watch, 'get_watch_data', return_value={'video': video}), \
         mock.patch.object(watch, 'get_media_formats', return_value=[]), \
         mock.patch.object(watch, 'available_qualities_from_formats', return_value=['medium']):
        response = app.test_client().get('/get_video_info?video_id=abc')
    info = parse_qs(response.get_data(as_text=True))
    assert info['status'] == ['ok']
    assert info['title'] == ['A & B']
    assert info['length_seconds'] == ['65']
    assert info['fmt_list'] == ['34/640x360/9/0/115']


def test_get_video_info_for_the_html5_player():
    video = {'title': 'A & B', 'channel_name': 'Someone', 'duration': '1:05'}
    related = [{'type': 'video', 'id': 'def', 'title': 'Next', 'view_count': 1}]
    formats = [{'url': '/get_video?v=abc&q=medium', 'type': 'video/mp4', 'quality': 'medium', 'itag': '18'}]
    with mock.patch.object(watch, 'get_watch_data', return_value={'video': video}), \
         mock.patch.object(watch, 'get_watch_related', return_value={'related': related}) as get_related, \
         mock.patch.object(player, 'get_video_available_stream_formats', return_value=formats):
        client = app.test_client()
        info = parse_qs(client.get('/get_video_info?html5=1&video_id=abc').get_data(as_text=True))
        get_related.side_effect = RuntimeError
        without_related = parse_qs(client.get('/get_video_info?html5=1&video_id=abc').get_data(as_text=True))
    stream = parse_qs(info['url_encoded_fmt_stream_map'][0])
    assert (stream['type'], stream['url']) == (['video/mp4'], ['/get_video?v=abc&q=medium'])
    assert parse_qs(info['rvs'][0])['id'] == ['def']
    assert without_related['status'] == ['ok'] and 'rvs' not in without_related


def test_get_video_info_failure():
    with mock.patch.object(watch, 'get_watch_data', side_effect=Forbidden('This video is private.')):
        response = app.test_client().get('/get_video_info?video_id=abc')
    info = parse_qs(response.get_data(as_text=True))
    assert info['status'] == ['fail']
    assert info['reason'] == ['This video is private.']
    assert parse_qs(app.test_client().get('/get_video_info').get_data(as_text=True))['status'] == ['fail']
