"""Playing videos while they are fetched: helpers/dash.py, helpers/stream.py, helpers/sources.py."""

import dataclasses
import shutil
import subprocess
import threading
import time
from unittest import mock

import pytest

from app import app
from config import config
from helpers import dash, player, sources, stream
from helpers.dash import DashError, Track
from pages import backtube
from test_flash import tags

pytestmark = pytest.mark.skipif(not shutil.which('ffmpeg'), reason='ffmpeg is not installed')

FORMATS = [{'format_id': '134'}, {'format_id': '135'}, {'format_id': '140'}]
VERSIONS = {'134': '11', '135': '22', '140': '33'}
MP4 = 'stream_134.11_140.33.mp4'


def ffmpeg(*args):
    return subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', *map(str, args)],
                          check=True, capture_output=True).stdout


@pytest.fixture(scope='module')
def youtube(tmp_path_factory):
    """12 seconds of video in 2-second fragments (with B-frames), and audio in others."""

    folder = tmp_path_factory.mktemp('youtube')
    indexed = ['-movflags', '+dash+global_sidx+delay_moov']
    for name, size in (('134', '64x36'), ('135', '96x54')):
        ffmpeg('-f', 'lavfi', '-i', f'testsrc=size={size}:rate=10:duration=12', '-c:v', 'libx264', '-g', '20',
               '-bf', '2', '-pix_fmt', 'yuv420p', *indexed, '-movflags', '+frag_keyframe', folder / f'{name}.mp4')
    ffmpeg('-f', 'lavfi', '-i', 'sine=duration=12', '-c:a', 'aac', *indexed, '-frag_duration', '3000000',
           folder / '140.mp4')
    return {name: (folder / f'{name}.mp4').read_bytes() for name in VERSIONS}


class Server:
    """Stands in for YouTube and the media store."""

    def __init__(self, streams):
        self.streams, self.saved, self.requests, self.batches = streams, {}, [], []

    def fetch(self, video_id, format_id, version, start, stop):
        assert version == VERSIONS[format_id]
        self.requests.append((format_id, start, stop))
        return self.streams[format_id][start:stop]

    def fetch_many(self, video_id, format_id, version, ranges):
        self.batches.append((format_id, len(ranges)))
        return [self.streams[format_id][start:stop] for start, stop in ranges]

    def fetched(self, format_id):
        return sum(min(stop, len(self.streams[format_id])) - start
                   for name, start, stop in self.requests if name == format_id)


@pytest.fixture
def server(youtube, tmp_path, monkeypatch):
    server = Server(youtube)
    configured = dataclasses.replace(config, cache_dir=str(tmp_path), video_token_secret='')
    for module in ('helpers.player.config', 'app.config', 'helpers.video_token.config'):
        monkeypatch.setattr(module, configured)
    monkeypatch.setattr('app.viewcount.count_view', mock.Mock())
    monkeypatch.setattr(sources, 'fetch', server.fetch)
    monkeypatch.setattr(sources, 'fetch_many', server.fetch_many)
    monkeypatch.setattr(sources, 'get', lambda video_id: {
        name: {'version': version} for name, version in VERSIONS.items()})
    monkeypatch.setattr(player, 'get_media_formats', lambda video_id: FORMATS)
    monkeypatch.setattr(player.media_store, 'get_saved', lambda video_id: dict(server.saved))
    monkeypatch.setattr(player.media_store, 'update_saved',
                        lambda video_id, key, entry: server.saved.__setitem__(key, entry))
    server.folder = tmp_path / 'media' / 'abc'
    yield server
    wait_for(lambda: not stream._saving)  # or it would be saved in the next test


def get(url, **headers):
    return app.test_client().get(url, buffered=True, headers={k.replace('_', '-'): v for k, v in headers.items()})


def wait_for(condition):
    deadline = time.monotonic() + 4
    while not condition():
        assert time.monotonic() < deadline, 'timed out'
        time.sleep(0.02)


def frames(path, maps=('0:v', '0:a')):
    """Hashes of every decoded picture and of all the sound."""

    return [ffmpeg('-i', path, '-map', stream_, '-f', 'framehash' if stream_ == '0:v' else 'hash', '-')
            .decode().split('\n')[-101:] for stream_ in maps]


# --- MP4 --------------------------------------------------------------------------------

def test_mp4_plays_like_its_streams(server, youtube, tmp_path):
    location = get('/get_video?v=abc&q=medium&delivery=live').location
    assert location == f'/media/abc/{MP4}'
    response = get(location)
    assert (response.status_code, response.mimetype) == (200, 'video/mp4')
    assert response.content_length == len(response.data)

    combined, video, audio = tmp_path / 'combined.mp4', tmp_path / 'v.mp4', tmp_path / 'a.mp4'
    combined.write_bytes(response.data)
    video.write_bytes(youtube['134'])
    audio.write_bytes(youtube['140'])
    expected = tmp_path / 'expected.mp4'
    ffmpeg('-i', video, '-i', audio, '-map', '0', '-map', '1', '-c', 'copy', expected)
    pictures, sound = frames(combined)
    assert pictures == frames(expected)[0]
    assert sound == frames(audio, maps=['0:a'])[0]  # remuxing trims the end


def test_mp4_ranges(server):
    whole = get(f'/media/abc/{MP4}').data
    for start, stop in ((0, 1), (100, 5000), (len(whole) - 7, len(whole)), (0, len(whole))):
        response = get(f'/media/abc/{MP4}', Range=f'bytes={start}-{stop - 1}')
        assert response.status_code == 206 and response.data == whole[start:stop]
        assert response.headers['Content-Range'] == f'bytes {start}-{stop - 1}/{len(whole)}'
    assert get(f'/media/abc/{MP4}', Range=f'bytes={len(whole)}-').status_code == 416
    head = app.test_client().head(f'/media/abc/{MP4}')
    assert head.content_length == len(whole) and head.data == b''


def test_a_range_only_fetches_what_it_needs(server, youtube):
    size = int(app.test_client().head(f'/media/abc/{MP4}').headers['Content-Length'])
    server.requests.clear()
    get(f'/media/abc/{MP4}', Range=f'bytes={size - 10}-')
    assert len(server.requests) == 1


def packets(path):
    """Time, size and flags of every frame."""

    return subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'packet=stream_index,pts_time,dts_time,size,flags',
                           '-of', 'csv', path], check=True, capture_output=True, text=True).stdout.split()


def test_ordinary_mp4(server, youtube, tmp_path):
    location = get('/get_video?v=abc&q=medium&delivery=paced').location
    # So far only the fragments' headers, besides the first fragment of each stream
    assert not server.saved
    missing = {name: len(Track(server.folder, f'{name}.{VERSIONS[name]}', None).fragments) - 1
               for name in ('134', '140')}
    assert missing['140'] > 1
    assert sorted(server.batches) == sorted(missing.items())
    server.requests.clear()
    with mock.patch.object(stream.time, 'sleep'):
        data = get(location).data
    for start, stop in ((0, 1), (50, 9000), (len(data) - 9, len(data))):
        assert get(location, Range=f'bytes={start}-{stop - 1}').data == data[start:stop]
    assert b'moof' not in data and b'mvex' not in data and data.index(b'moov') < data.index(b'mdat')
    assert len(server.requests) == sum(missing.values())  # the index isn't made again
    wait_for(lambda: {'medium', 'track_140'} <= set(server.saved))

    ours, expected = tmp_path / 'ours.mp4', tmp_path / 'expected.mp4'
    ours.write_bytes(data)
    (tmp_path / 'v.mp4').write_bytes(youtube['134'])
    (tmp_path / 'a.mp4').write_bytes(youtube['140'])
    ffmpeg('-i', tmp_path / 'v.mp4', '-i', tmp_path / 'a.mp4', '-map', '0', '-map', '1', '-c', 'copy', expected)
    assert sorted(packets(ours)) == sorted(packets(expected))
    assert frames(ours)[0] == frames(expected)[0]


def test_frame_lists_share_the_request_limit(server, monkeypatch):
    lock, running, most = threading.Lock(), 0, 0

    def fetch_many(*args):
        nonlocal running, most
        with lock:
            running += 1
            most = max(most, running)
        time.sleep(0.05)
        with lock:
            running -= 1
        return server.fetch_many(*args)

    monkeypatch.setattr(sources, 'fetch_many', fetch_many)
    monkeypatch.setattr(dash, '_HEADERS_PER_REQUEST', 1)
    get('/get_video?v=abc&q=medium&delivery=paced')
    assert {name for name, _ in server.batches} == {'134', '140'}
    assert most == dash.HEADER_REQUESTS


def test_client_playback_is_prepared_once(server, monkeypatch):
    video_id = 'abcdefghijk'
    make = mock.Mock(side_effect=stream.OrdinaryMp4._make)

    def slowly(cls, *args):
        time.sleep(0.2)
        return make(*args)

    monkeypatch.setattr(stream.OrdinaryMp4, '_make', classmethod(slowly))
    player.prepare_client_playback(video_id)
    sources.prefetch.assert_called_once_with(video_id)  # no quality to go by yet
    make.assert_not_called()

    monkeypatch.setattr(player, '_client_quality', 'medium')
    player.prepare_client_playback(video_id, 'live')
    assert sources.prefetch.call_count == 2  # a fragmented MP4 needs no index
    make.assert_not_called()

    player.prepare_client_playback(video_id)
    player.prepare_client_playback(video_id)
    location = get(f'/get_video?v={video_id}&q=medium').location
    assert location == f'/media/{video_id}/paced_134.11_140.33.mp4'
    make.assert_called_once()


# --- FLV --------------------------------------------------------------------------------

def test_flv_plays_like_ffmpegs(server, youtube, tmp_path):
    location = get('/get_video?v=abc&q=medium&container=flv').location
    assert location == '/media/abc/paced_134.11_140.33.flv'
    with mock.patch.object(stream.time, 'sleep'):
        response = get(location)
    assert response.mimetype == 'video/x-flv'
    assert response.content_length == len(response.data)

    mp4, expected = tmp_path / 'expected.mp4', tmp_path / 'expected.flv'
    (tmp_path / 'v.mp4').write_bytes(youtube['134'])
    (tmp_path / 'a.mp4').write_bytes(youtube['140'])
    ffmpeg('-i', tmp_path / 'v.mp4', '-i', tmp_path / 'a.mp4', '-map', '0', '-map', '1', '-c', 'copy', mp4)
    ffmpeg('-i', mp4, '-c', 'copy', expected)

    def media(data, kind, header):
        return [(t, body) for k, t, body in tags(data) if k == kind and body[1] == 1 and len(body) > header]

    for kind, header in ((9, 5), (8, 2)):
        ours, theirs = media(response.data, kind, header), media(expected.read_bytes(), kind, header)
        assert [body[header:] for _, body in ours] == [body[header:] for _, body in theirs]
        offsets = [a - b for (a, _), (b, _) in zip(ours, theirs)]
        assert max(offsets) - min(offsets) <= 1


@pytest.mark.parametrize('begin, start', [(2500, 2.0), (7999, 6.0), (99_000, 10.0)])
def test_flv_from_a_time(server, begin, start):
    response = get(f'/get_video?v=abc&q=medium&container=flv&begin={begin}')
    assert response.status_code == 200 and response.content_length == len(response.data)
    found = list(tags(response.data))
    metadata = found[0][2]
    assert b'requiresTimeOffset\x01\x01' in metadata and b'framerate' in metadata
    pictures = [(t, body) for kind, t, body in found if kind == 9 and body[1] == 1]
    assert pictures[0][0] == 0 and pictures[0][1][0] == 0x17
    assert len(pictures) == round((12 - start) * 10)
    sound = [t for kind, t, body in found if kind == 8 and body[1] == 1]
    assert sound == sorted(sound) and sound[0] < 50
    # Only the fragments from there on, besides the header
    first = min(offset for name, offset, _ in server.requests if name == '134' and offset)
    assert first > 1000


def test_padding_is_exact():
    for size in (64, 65, 1000, stream._PADDING_SIZE, stream._PADDING_SIZE + 63, 3 * stream._PADDING_SIZE + 5):
        padding = b''.join(stream._padding(size))
        assert len(padding) == size
        assert all(kind == 18 for kind, _, _ in tags(b'FLV' + bytes(10) + padding))


# --- pacing -----------------------------------------------------------------------------

def test_pacing(monkeypatch):
    clock = [100.0]
    monkeypatch.setattr(stream.time, 'monotonic', lambda: clock[0])
    monkeypatch.setattr(stream.time, 'sleep', lambda seconds: clock.__setitem__(0, clock[0] + seconds))

    def moments(pacer, cached=False):
        start = clock[0]
        result = []
        for media_time in (60, 70, 80, 95, 110):
            pacer.wait(media_time, cached)
            result.append(clock[0] - start)
        return result

    assert moments(stream._Pacer(True)) == pytest.approx([0, 0, 0, 10, 20])
    assert moments(stream._Pacer(True), cached=True) == [0] * 5
    assert moments(stream._Pacer(False)) == [0] * 5


def test_who_is_paced(server):
    assert '/stream_' in get('/get_video?v=abc&q=medium&delivery=live').location
    assert '/paced_' in get('/get_video?v=abc&q=medium&delivery=paced').location
    assert '/paced_' in get('/get_video?v=abc&q=medium&container=flv').location


@pytest.mark.parametrize('streaming, file_name', [
    (True, 'paced_134.11_140.33.mp4'), (False, 'video_medium.mp4'),
])
def test_clients_that_ask_for_nothing(server, monkeypatch, streaming, file_name):
    monkeypatch.setattr(player, 'config', dataclasses.replace(player.config, gdata_streaming=streaming))
    assert get('/get_video?v=abc&q=medium&fallback=1').location == f'/media/abc/{file_name}'
    assert '/paced_' in get('/get_video?v=abc&q=large&container=flv').location


def test_modern_browsers_ask_for_live_delivery(server):
    agent = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0'
    with app.test_request_context('/', headers={'User-Agent': agent}):
        assert all(f['url'].endswith('&delivery=live') for f in player.get_video_available_stream_formats('abc'))


SAFARI_7 = ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_9_5) AppleWebKit/537.78.2 (KHTML, like Gecko) '
            'Version/7.0.6 Safari/537.78.2')


IE_9 = 'Mozilla/5.0 (compatible; MSIE 9.0; Windows NT 6.1; Trident/5.0)'
FIREFOX_24 = 'Mozilla/5.0 (Windows NT 6.1; rv:24.0) Gecko/20100101 Firefox/24.0'


@pytest.mark.parametrize('agent', [SAFARI_7, IE_9, FIREFOX_24, ''])
def test_other_browsers_ask_for_an_ordinary_mp4(server, monkeypatch, agent):
    with app.test_request_context('/', headers={'User-Agent': agent}):
        assert all(f['url'].endswith('&delivery=paced') for f in player.get_video_available_stream_formats('abc'))

        # Its list of frames is made ahead, whatever is configured for GData clients
        monkeypatch.setattr(player, 'config', dataclasses.replace(player.config, gdata_streaming=False))
        monkeypatch.setattr(player, '_client_quality', 'medium')
        player.prepare_page_playback('abcdefghijk')
    wait_for(lambda: list(server.folder.parent.glob('abcdefghijk/*.index')))


@pytest.mark.parametrize('query, expected', [
    ('&delivery=live', 'fragmented MP4, as fast as the client reads (delivery=live, in the URL)'),
    ('', 'ordinary MP4, just ahead of playback (delivery=paced, server default)'),
    ('&delivery=complete', 'complete MP4, not streamed (delivery=complete, in the URL)'),
    ('&container=flv', 'FLV, just ahead of playback'),
])
def test_streaming_type_is_logged(server, caplog, query, expected):
    caplog.set_level('DEBUG', logger='logger')
    get(f'/get_video?v=abc&q=medium{query}', User_Agent=IE_9)
    assert f'/get_video abc for Internet Explorer 9 on Windows 7: {expected}' in caplog.messages


def test_saved_videos_and_unknown_clients_are_logged(server, caplog):
    caplog.set_level('DEBUG', logger='logger')
    server.saved['medium'] = {'file': 'video_medium.mp4'}
    get('/get_video?v=abc&q=medium', User_Agent='NSPlayer/12.0')
    assert ("/get_video abc for unknown client 'NSPlayer/12.0': saved MP4, nothing to fetch (video_medium.mp4)"
            in caplog.messages)


def test_fetching_is_logged(server, caplog):
    caplog.set_level('DEBUG', logger='logger')
    get(get('/get_video?v=abc&q=medium&delivery=paced').location, Range='bytes=0-')
    log = '\n'.join(caplog.messages)
    for expected in ('abc: format 134: fetching the header and index', 'fetching the frame lists of 5 of 6 fragments',
                     'the list of frames for an ordinary MP4: done in', 'abc: format 134: fetching fragment 1 of 6 (0-2 s)',
                     '(asked for: bytes=0-)', 'KB of abc/paced_134.11_140.33.mp4 in'):
        assert expected in log


# --- saving -----------------------------------------------------------------------------

def test_complete_streams_are_saved(server):
    get(f'/media/abc/{MP4}')
    wait_for(lambda: 'medium' in server.saved)
    assert server.saved['track_140']['file'] == '140.33.dash'
    assert (server.folder / 'video_medium.mp4').is_file()
    assert not list(server.folder.glob('*.part*')) and not list(server.folder.glob('*.have'))
    assert get('/get_video?v=abc&q=medium').location == '/media/abc/video_medium.mp4'


def test_a_partly_watched_video_is_not_saved_but_resumes(server, youtube):
    get(f'/media/abc/{MP4}', Range='bytes=0-3000')
    assert not server.saved
    get(f'/media/abc/{MP4}')
    wait_for(lambda: 'medium' in server.saved)
    for name in ('134', '140'):  # every byte once; the header is guessed too large
        assert server.fetched(name) <= len(youtube[name]) + 16 * 1024


def test_audio_is_reused(server):
    get(f'/media/abc/{MP4}')
    wait_for(lambda: 'medium' in server.saved)
    server.requests.clear()

    get(get('/get_video?v=abc&q=large&delivery=live').location)
    assert {name for name, _, _ in server.requests} == {'135'}

    server.requests.clear()
    assert get('/get_video?v=abc&q=audio_high').location == '/media/abc/audio_high.m4a'
    assert not server.requests
    assert server.saved['audio_high']['type'] == 'audio/mp4'
    wait_for(lambda: 'large' in server.saved)


def test_dashboard_lists_the_kept_audio_as_a_quality():
    track = {'file': '140.33.dash', 'type': 'audio/mp4', 'quality': 'audio_high'}
    saved = {'medium': {'file': 'video_medium.mp4'}, 'track_140': track}

    def listed():
        return [entry['quality'] for entry in backtube._saved_qualities({'video_id': 'abc', 'saved': saved})]

    assert sorted(listed()) == ['audio_high', 'medium']
    saved['audio_high'] = {'file': 'audio_high.m4a'}
    assert sorted(listed()) == ['audio_high', 'medium']


def test_complete_delivery(server):
    assert get('/get_video?v=abc&q=medium&delivery=complete').location == '/media/abc/video_medium.mp4'
    assert get('/media/abc/video_medium.mp4').status_code == 200
    assert {'medium', 'track_140'} <= set(server.saved)
    assert len([r for r in server.requests if r[0] == '134']) == 2  # the header, then all the rest


def test_unusable_streams_are_downloaded_by_ytdlp(server, monkeypatch):
    server.streams = {name: data[:40] + bytes(5000) for name, data in server.streams.items()}
    download = mock.Mock()
    monkeypatch.setattr(player, 'download_video', download)
    assert get('/get_video?v=abc&q=medium').location == '/media/abc/video_medium.mp4'
    assert download.call_args.args[1] == '134+140'


def test_failure_before_the_first_byte(server, monkeypatch):
    monkeypatch.setattr(sources, 'fetch', mock.Mock(side_effect=sources.SourceError('no')))
    assert get(f'/media/abc/{MP4}').status_code == 502


# --- the cache --------------------------------------------------------------------------

def test_leftover_state_of_a_deleted_file_is_ignored(tmp_path, youtube):
    data = youtube['134']
    fetch = mock.Mock(side_effect=lambda start, stop: data[start:stop])
    Track(tmp_path, '134.11', fetch).read(0)
    (tmp_path / '134.11.part.dash').unlink()
    track = Track(tmp_path, '134.11', fetch)
    assert not track.has(0)
    fragment = track.fragments[0]
    assert track.read(0) == data[fragment.offset:fragment.offset + fragment.size]


def test_short_answers_are_not_cached(tmp_path, youtube):
    data = youtube['134']
    track = Track(tmp_path, '134.11', lambda start, stop: data[start:stop] if not start else b'short')
    with pytest.raises(DashError):
        track.read(1)
    assert not track.has(1)


@pytest.mark.parametrize('name', [
    'abc/video_medium.mp4', 'abc/stream_134_140.mp4', 'abc/stream_134.1_140.2.exe',
    '../stream_134.1_140.2.mp4', 'a/b/stream_134.1_140.2.mp4', 'abc/stream_134.1_140.2.mp4/x',
])
def test_other_paths_are_not_streams(name):
    assert stream.parse_path(name) is None


# --- lookups ----------------------------------------------------------------------------

def _source(url, version='1', available_at=0):
    return {'url': url, 'headers': {}, 'version': version, 'available_at': available_at,
            'expires_at': time.time() + 9999}


def test_sources_from_info():
    url = 'https://r1.googlevideo.com/videoplayback?expire=1800000000&lmt=123&itag=134'
    found = sources.sources_from_info({'formats': [
        {'format_id': '134', 'url': url, 'protocol': 'https', 'available_at': 5, 'http_headers': {'A': 'b'}},
        {'format_id': '140-1', 'url': url, 'protocol': 'https'},
        {'format_id': '248', 'url': url, 'protocol': 'https'},
        {'format_id': '135', 'url': url, 'protocol': 'm3u8_native'},
        {'format_id': '136', 'url': 'https://example.com/', 'protocol': 'https'},
    ]})
    assert set(found) == {'134', '140-1'}
    assert found['134'] == {'url': url, 'headers': {'A': 'b'}, 'version': '123',
                            'available_at': 5, 'expires_at': 1800000000}


def test_rejected_url_is_looked_up_again(monkeypatch, caplog):
    caplog.set_level('DEBUG', logger='logger')
    monkeypatch.setattr(sources, 'get', lambda video_id: {'134': _source('old')})
    lookup = mock.Mock(return_value=([], {'134': _source('new')}))
    monkeypatch.setattr(sources, 'lookup', lookup)
    answers = {'old': mock.Mock(status_code=403), 'new': mock.Mock(status_code=206, content=b'data')}
    monkeypatch.setattr(sources._session, 'get', lambda url, **kwargs: answers[url])
    assert sources.fetch('abc', '134', '1', 0, 4) == b'data'
    assert 'abc: YouTube sent 0.0 KB of format 134' in caplog.text and 'HTTP 403' in caplog.text
    lookup.assert_called_once_with('abc', rejected='old')

    answers['new'].status_code = 403
    with pytest.raises(sources.SourceError, match='HTTP 403'):
        sources.fetch('abc', '134', '1', 0, 4)
    with pytest.raises(sources.SourceError, match='no longer'):
        sources.fetch('abc', '134', '2', 0, 4)


def test_fetch_many(monkeypatch):
    def answer(*parts):
        return b''.join(
            b'\r\n--X\r\nContent-Type: video/mp4\r\nContent-Range: bytes %d-%d/999\r\n\r\n%b'
            % (start, start + len(data) - 1, data) for start, data in parts) + b'\r\n--X--\r\n'

    tricky = b'\r\n--X\r\nContent-Range: bytes 1-2/9\r\n\r\n'
    request = mock.Mock(return_value=mock.Mock(content=answer((10, b'abcd'), (50, tricky))))
    monkeypatch.setattr(sources, '_request', request)
    ranges = [(10, 14), (50, 50 + len(tricky))]
    assert sources.fetch_many('abc', '134', '1', ranges) == [b'abcd', tricky]
    assert request.call_args.args[3] == f'10-13,50-{49 + len(tricky)}'

    for incomplete in (answer((10, b'abcd')), answer((10, b'abcd'))[:-15], b'plain data'):
        request.return_value.content = incomplete
        with pytest.raises(sources.SourceError):
            sources.fetch_many('abc', '134', '1', ranges)


def test_lookup_waits_for_another_worker(monkeypatch):
    claims = iter([False, False, True])
    monkeypatch.setattr(sources.time, 'sleep', lambda seconds: None)
    extract = mock.Mock()
    monkeypatch.setattr(sources, '_extract', extract)
    with mock.patch.multiple(
        sources.media_store, claim_lookup=lambda *args: next(claims), release_lookup=mock.DEFAULT,
        get=lambda video_id: {'formats': FORMATS, 'sources': {'134': _source('url')}},
    ):
        formats, found = sources.lookup('abc')
    assert formats == FORMATS and found['134']['url'] == 'url'
    extract.assert_not_called()
