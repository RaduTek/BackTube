"""Tests for the YouTube Music GData-style API.

No network or database: parsers run on small hand-built renderers shaped like
real music.youtube.com responses, and route tests stub the fetchers in
``helpers.innertube.music``.
"""

import xml.etree.ElementTree as ET
from unittest import mock

from app import app
from helpers.gdata import music as builders
from helpers.innertube import music


NS = {
    'a': 'http://www.w3.org/2005/Atom',
    'media': 'http://search.yahoo.com/mrss/',
    'os': 'http://a9.com/-/spec/opensearchrss/1.0/',
    'yt': 'http://gdata.youtube.com/schemas/2007',
    'ytm': 'urn:backtube:music',
}


def _browse_run(text, browse_id, page_type):
    return {
        'text': text,
        'navigationEndpoint': {'browseEndpoint': {
            'browseId': browse_id,
            'browseEndpointContextSupportedConfigs': {
                'browseEndpointContextMusicConfig': {'pageType': page_type},
            },
        }},
    }


def _flex(*runs):
    return {'musicResponsiveListItemFlexColumnRenderer': {'text': {'runs': list(runs)}}}


SEP = {'text': ' • '}
ARTIST_RUN = _browse_run('Daft Punk', 'UCdaft', 'MUSIC_PAGE_TYPE_ARTIST')
ALBUM_RUN = _browse_run('Discovery', 'MPREb_disc', 'MUSIC_PAGE_TYPE_ALBUM')
THUMB = {'musicThumbnailRenderer': {'thumbnail': {'thumbnails': [
    {'url': 'https://lh3.googleusercontent.com/art=w60-h60-l90-rj', 'width': 60, 'height': 60},
]}}}


def _song_item(video_type='MUSIC_VIDEO_TYPE_ATV'):
    return {'musicResponsiveListItemRenderer': {
        'thumbnail': THUMB,
        'flexColumns': [
            _flex({'text': 'One More Time', 'navigationEndpoint': {'watchEndpoint': {
                'videoId': 'vid1',
                'watchEndpointMusicSupportedConfigs': {
                    'watchEndpointMusicConfig': {'musicVideoType': video_type},
                },
            }}}),
            _flex(ARTIST_RUN, SEP, ALBUM_RUN, SEP, {'text': '5:20'}),
            _flex({'text': '1.2B plays'}),
        ],
        'playlistItemData': {'videoId': 'vid1'},
        'badges': [{'musicInlineBadgeRenderer': {'icon': {'iconType': 'MUSIC_EXPLICIT_BADGE'}}}],
    }}


# --- parsers ---------------------------------------------------------------

def test_classify_runs_by_shape_not_position():
    info = music.classify_runs([
        {'text': 'Single'}, SEP, ARTIST_RUN, SEP, {'text': '2001'}, SEP,
        {'text': '3:45'}, SEP, {'text': '54M views'}, SEP, {'text': '12 songs'},
    ])
    assert info['kind'] == 'Single'
    assert info['artists'] == [{'id': 'UCdaft', 'name': 'Daft Punk'}]
    assert info['year'] == '2001'
    assert info['duration_text'] == '3:45'
    assert info['count_text'] == '54M views'
    assert info['track_count_text'] == '12 songs'


def test_parse_song_list_item():
    song = music.parse_list_item(_song_item())
    assert song['type'] == 'song'
    assert song['id'] == 'vid1'
    assert song['artists'] == [{'id': 'UCdaft', 'name': 'Daft Punk'}]
    assert song['album'] == {'id': 'MPREb_disc', 'name': 'Discovery'}
    assert song['duration_seconds'] == 320
    assert song['play_count'] == 1_200_000_000
    assert song['video_type'] == 'ATV'
    assert song['explicit'] is True
    assert song['thumbnail_url'].endswith('=w544-h544-l90-rj')   # upscaled art


def test_album_track_inherits_defaults():
    item = _song_item()
    item['musicResponsiveListItemRenderer']['flexColumns'][1] = _flex()
    defaults = {'artists': [{'id': 'UCx', 'name': 'X'}], 'album': {'id': 'MPREb_a', 'name': 'A'}}
    song = music.parse_list_item(item, defaults)
    assert song['artists'] == [{'id': 'UCx', 'name': 'X'}]
    assert song['album'] == {'id': 'MPREb_a', 'name': 'A'}


def test_parse_collection_list_items():
    def item(title, browse_id, page_type, *subtitle):
        return {'musicResponsiveListItemRenderer': {
            'flexColumns': [_flex({'text': title}), _flex(*subtitle)],
            'navigationEndpoint': _browse_run('', browse_id, page_type)['navigationEndpoint'],
        }}

    artist = music.parse_list_item(item(
        'Daft Punk', 'UCdaft', 'MUSIC_PAGE_TYPE_ARTIST',
        {'text': 'Artist'}, SEP, {'text': '68.5M monthly audience'},
    ))
    assert artist['type'] == 'artist'
    assert artist['audience_count'] == 68_500_000

    album = music.parse_list_item(item(
        'Discovery', 'MPREb_disc', 'MUSIC_PAGE_TYPE_ALBUM',
        {'text': 'Album'}, SEP, ARTIST_RUN, SEP, {'text': '2001'},
    ))
    assert album['type'] == 'album'
    assert album['year'] == '2001'
    assert album['album_type'] == 'Album'

    playlist = music.parse_list_item(item(
        'Presenting Daft Punk', 'VLRDCLAKxyz', 'MUSIC_PAGE_TYPE_PLAYLIST',
        {'text': 'YouTube Music'}, SEP, {'text': '35 songs'},
    ))
    assert playlist['type'] == 'playlist'
    assert playlist['id'] == 'RDCLAKxyz'                  # VL prefix stripped
    assert playlist['author']['name'] == 'YouTube Music'
    assert playlist['track_count'] == 35


def test_parse_panel_video():
    song = music.parse_panel_video({'playlistPanelVideoRenderer': {
        'videoId': 'vid2',
        'title': {'runs': [{'text': 'Digital Love'}]},
        'longBylineText': {'runs': [ARTIST_RUN, SEP, ALBUM_RUN, SEP, {'text': '2001'}]},
        'lengthText': {'runs': [{'text': '4:58'}]},
        'navigationEndpoint': {'watchEndpoint': {'videoId': 'vid2'}},
    }})
    assert song['id'] == 'vid2'
    assert song['album']['id'] == 'MPREb_disc'
    assert song['duration_seconds'] == 298


# --- builders ----------------------------------------------------------------

def test_audio_only_for_songs_and_video_for_music_videos():
    with mock.patch('helpers.gdata.music.media_store.get_formats', return_value=None), \
         mock.patch('helpers.gdata.streams.media_store.get_formats', return_value=None):
        song = builders.build_song(music.parse_list_item(_song_item('MUSIC_VIDEO_TYPE_ATV')))
        video = builders.build_song(music.parse_list_item(_song_item('MUSIC_VIDEO_TYPE_OMV')))

    assert {c['medium'] for c in song['media_contents']} == {'audio'}
    assert [c['yt_format'] for c in song['media_contents']] == [140, 139]
    assert song['media_contents'][0]['is_default']
    assert song['video_type_name'] == 'song'

    mediums = [c['medium'] for c in video['media_contents']]
    assert 'audio' in mediums and 'video' in mediums
    assert sum(c['is_default'] for c in video['media_contents']) == 1
    assert video['video_type_name'] == 'official_video'


def test_audio_format_filter_only_applies_to_audio_itags():
    with mock.patch('helpers.gdata.music.media_store.get_formats', return_value=None):
        assert [c['yt_format'] for c in builders.audio_contents('v', [18, 22])] == [140, 139]
        assert [c['yt_format'] for c in builders.audio_contents('v', [139])] == [139]


# --- routes ------------------------------------------------------------------

def _get(url):
    return app.test_client().get(url)


def test_song_search_feed():
    items = [music.parse_list_item(_song_item())]
    with mock.patch.object(music, 'search', return_value=(items, True, 1_700_000_000)) as search, \
         mock.patch('helpers.gdata.music.media_store.get_formats', return_value=None):
        resp = _get('/feeds/api/music/songs?q=daft&start-index=21&max-results=5')

    search.assert_called_once_with('daft', 'songs', 20, 5)
    assert resp.status_code == 200
    assert resp.content_type.startswith('application/atom+xml')
    root = ET.fromstring(resp.data)
    entry = root.find('a:entry', NS)
    assert entry.findtext('a:title', namespaces=NS) == 'One More Time'
    assert entry.find('ytm:album', NS).get('id') == 'MPREb_disc'
    content = entry.find('media:group/media:content', NS)
    assert content.get('type') == 'audio/mp4'
    assert content.get('url').endswith('/get_video?v=vid1&q=audio_high')
    assert root.findtext('os:startIndex', namespaces=NS) == '21'
    assert any(link.get('rel') == 'next' for link in root.findall('a:link', NS))


def test_playlist_search_type_validation():
    assert _get('/feeds/api/music/playlists?q=x&type=bogus').status_code == 400
    assert _get('/feeds/api/music/songs').status_code == 400


def test_album_feed_has_collection_meta():
    album = {
        'type': 'album', 'id': 'MPREb_disc', 'title': 'Discovery', 'album_type': 'Album',
        'artists': [{'id': 'UCdaft', 'name': 'Daft Punk'}], 'year': '2001',
        'track_count': 14, 'playlist_id': 'OLAK5uy_x', 'thumbnail_url': '', 'fetched_at': 1,
    }
    tracks = [music.parse_list_item(_song_item())]
    with mock.patch.object(music, 'get_album', return_value=(album, tracks, False)), \
         mock.patch('helpers.gdata.music.media_store.get_formats', return_value=None):
        resp = _get('/feeds/api/music/albums/MPREb_disc')

    root = ET.fromstring(resp.data)
    assert root.findtext('ytm:albumType', namespaces=NS) == 'Album'
    assert root.findtext('yt:playlistId', namespaces=NS) == 'OLAK5uy_x'
    assert root.findtext('os:totalResults', namespaces=NS) == '14'
    assert root.find('a:entry/media:group/yt:position', NS).text == '1'


def test_not_found_and_bad_ids():
    with mock.patch.object(music, 'get_song', side_effect=music.MusicNotFound('x')):
        assert _get('/feeds/api/music/songs/abc123').status_code == 404
    assert _get('/feeds/api/music/songs/bad$id').status_code == 400
    assert _get('/feeds/api/music/artists/UCdaft/bogus').status_code == 404


# --- standard feeds (home & charts) ------------------------------------------

def _charts_page(country, *shelves):
    return {'contents': {'singleColumnBrowseResultsRenderer': {'tabs': [{'tabRenderer': {
        'content': {'sectionListRenderer': {'contents': [
            {'musicShelfRenderer': {'subheaders': [{'musicSideAlignedItemRenderer': {
                'startItems': [{'musicSortFilterButtonRenderer': {
                    'title': {'runs': [{'text': country}]},
                }}],
            }}]}},
            *({'musicCarouselShelfRenderer': {
                'header': {'musicCarouselShelfBasicHeaderRenderer': {
                    'title': {'runs': [{'text': title}]},
                }},
                'contents': items,
            }} for title, items in shelves),
        ]}},
    }}]}}}


def _chart_playlist(title, playlist_id):
    return {'musicTwoRowItemRenderer': {
        'title': {'runs': [{'text': title}]},
        'subtitle': {'runs': [
            {'text': 'Chart'}, SEP,
            _browse_run('YouTube Charts', 'FEmusic_charts', 'MUSIC_PAGE_TYPE_USER_CHANNEL'),
        ]},
        'navigationEndpoint': _browse_run(
            '', f'VL{playlist_id}', 'MUSIC_PAGE_TYPE_PLAYLIST',
        )['navigationEndpoint'],
    }}


def _ranked_artist(rank, name, channel_id):
    return {'musicResponsiveListItemRenderer': {
        'flexColumns': [_flex({'text': name}), _flex({'text': '1.2M subscribers'})],
        'customIndexColumn': {'musicCustomIndexColumnRenderer': {
            'text': {'runs': [{'text': str(rank)}]},
        }},
        'navigationEndpoint': _browse_run(
            '', channel_id, 'MUSIC_PAGE_TYPE_ARTIST',
        )['navigationEndpoint'],
    }}


def test_fetch_charts_parses_playlists_and_ranked_artists():
    page = _charts_page(
        'United States',
        ('Video charts', [_chart_playlist('Trending 20 United States', 'OLAK5uy_t')]),
        ('Top artists', [_ranked_artist(1, 'Drake', 'UCdrake')]),
    )
    with mock.patch.object(music.music_client, 'browse', return_value=page) as browse:
        charts = music._fetch_charts('US')

    browse.assert_called_once_with('FEmusic_charts', form_data={'selectedValues': ['US']})
    assert charts['country'] == 'United States'
    playlist, = charts['playlists']
    assert playlist['id'] == 'OLAK5uy_t'
    assert playlist['shelf'] == 'Video charts'
    assert playlist['author'] == {'id': '', 'name': 'YouTube Charts'}   # not a channel
    artist, = charts['artists']
    assert (artist['name'], artist['rank'], artist['shelf']) == ('Drake', 1, 'Top artists')


def test_unknown_chart_region_is_not_found():
    page = _charts_page('Global', ('Top artists', [_ranked_artist(1, 'X', 'UCx')]))
    with mock.patch.object(music.music_client, 'browse', return_value=page):
        try:
            music._fetch_charts('QQ')
        except music.MusicNotFound:
            pass
        else:
            raise AssertionError('expected MusicNotFound')
    assert music.normalize_region('us') == 'US'
    assert music.normalize_region('global') == music.normalize_region(None) == 'ZZ'
    assert music.normalize_region('USA') == ''


def test_home_feed_carries_shelves():
    song = {**music.parse_list_item(_song_item()), 'shelf': 'Quick picks'}
    with mock.patch.object(music, 'get_home', return_value=([song], True, 1)) as home, \
         mock.patch('helpers.gdata.music.media_store.get_formats', return_value=None):
        resp = _get('/feeds/api/music/standardfeeds/home?max-results=10')

    home.assert_called_once_with(0, 10)
    root = ET.fromstring(resp.data)
    assert root.findtext('a:entry/ytm:shelf', namespaces=NS) == 'Quick picks'
    assert any(link.get('rel') == 'next' for link in root.findall('a:link', NS))


def test_chart_feeds():
    charts = {
        'region': 'US', 'country': 'United States', 'fetched_at': 1,
        'playlists': [{
            'type': 'playlist', 'id': 'OLAK5uy_t', 'title': 'Trending 20 United States',
            'author': {'id': '', 'name': 'YouTube Charts'}, 'shelf': 'Video charts',
        }],
        'artists': [
            {'type': 'artist', 'id': f'UC{i}', 'name': f'A{i}', 'rank': i, 'shelf': 'Top artists'}
            for i in range(1, 4)
        ],
    }
    with mock.patch.object(music, 'get_charts', return_value=charts) as get_charts:
        resp = _get('/feeds/api/music/standardfeeds/us/top_artists?start-index=2&max-results=1')
    get_charts.assert_called_once_with('US')
    root = ET.fromstring(resp.data)
    assert root.find('ytm:region', NS).get('code') == 'US'
    assert root.findtext('os:totalResults', namespaces=NS) == '3'
    assert root.findtext('a:entry/ytm:rank', namespaces=NS) == '2'
    assert any(link.get('rel') == 'next' for link in root.findall('a:link', NS))

    playlist = {'type': 'playlist', 'id': 'OLAK5uy_t', 'title': 'Trending 20 United States',
                'track_count': 20, 'fetched_at': 1}
    tracks = [{**music.parse_list_item(_song_item()), 'rank': 1}]
    with mock.patch.object(music, 'get_chart_playlist',
                           return_value=(charts, playlist, tracks, True)) as chart, \
         mock.patch('helpers.gdata.music.media_store.get_formats', return_value=None):
        resp = _get('/feeds/api/music/standardfeeds/trending')
    chart.assert_called_once_with('ZZ', 'trending', 0, 20)
    root = ET.fromstring(resp.data)
    assert root.findtext('a:title', namespaces=NS) == 'Trending 20 United States'
    assert root.findtext('a:entry/ytm:rank', namespaces=NS) == '1'

    assert _get('/feeds/api/music/standardfeeds/bogus').status_code == 404
    assert _get('/feeds/api/music/standardfeeds/USA/charts').status_code == 404
