"""Settings for the original Flash watch-page players (``watch_as3``).

The SWFs are YouTube's own, rebuilt by ``tools/flash_player`` to accept streams from
the server that hosts them. This module speaks their dialect: format and stream
lists keyed by the itags of the time, and the ``get_video_info`` reply they ask for once
their stream URLs count as expired. All versions get the same arguments, and ignore the
lists that only another version knows.
"""

from __future__ import annotations

from datetime import datetime
from urllib.parse import quote, urlencode

from flask import request

from config import config
from . import video_token
from .flags import get_flag, get_layout

# Player version -> SWF. A layout uses the version of the same name, if there is one.
SWF_URLS = {
    '2009': '/site_assets/2009/watch_as3-vfl138567-backtube.swf',
    '2010': '/site_assets/2010/watch_as3-vfl5PVWS5-backtube.swf',
    '2011': '/site_assets/2011/watch_as3-vflYi8Mkr-backtube.swf',
    '2012': '/site_assets/2012/watch_as3-vfl9enKfv-backtube.swf',
    '2013': '/site_assets/2013/watch_as3-vfl2bX4Ds-backtube.swf',
}
_DEFAULT_VERSION = '2012'

# Quality tag -> (itag, frame size) the player knows it by, best first. Every
# stream is really FLV; for 720p and 1080p the player only knows MP4 itags, but it
# plays whatever container the URL returns.
_FORMATS = {
    'hd1080': ('37', '1920x1080'),
    'hd720': ('22', '1280x720'),
    'large': ('35', '854x480'),
    'medium': ('34', '640x360'),
    'small': ('5', '426x240'),
}
# "itag/size/minimum Flash version": H.264 needs Flash Player 9.0.115
_MINIMUM_FLASH = '9/0/115'

# YouTube's own experiment id for turning "tag streaming" off. That mode splits an
# MP4 into byte ranges and feeds it to NetStream.appendBytes, which Ruffle lacks.
_NO_TAG_STREAMING = '904448'

# "flash" is the layout's own version, "flash-2010" a specific one.
PLAYERS = ('html5', 'flash', *(f'flash-{version}' for version in SWF_URLS))


def _server_choice() -> str:
    choice = config.player.strip().lower()
    return choice if choice in PLAYERS else 'html5'


def default_player() -> str:
    """The server's player, "html5" or "flash", used when the user has no preference."""

    return 'html5' if _server_choice() == 'html5' else 'flash'


def _choice() -> str:
    """``?player=`` wins, then the user's setting, then the server's default."""

    for choice in (request.args.get('player', ''), get_flag('preferred_player')):
        choice = choice.strip().lower()
        if choice in PLAYERS:
            return choice
    return _server_choice()


def wants_flash() -> bool:
    """Whether to serve the Flash player."""

    return _choice() != 'html5'


def swf_url() -> str:
    """The SWF to use: ``?player=flash-<version>``, then the user's Flash version setting,
    then a version set with the player preference or by the server, then the layout's own."""

    requested = request.args.get('player', '').strip().lower()
    for version in (
        requested.removeprefix('flash-') if requested in PLAYERS else '',
        get_flag('preferred_flash_version'),
        _choice().removeprefix('flash-'),
        get_layout(),
    ):
        if version in SWF_URLS:
            return SWF_URLS[version]
    return SWF_URLS[_DEFAULT_VERSION]


def stream_args(video_id: str, qualities: list[str], pt: str = '') -> dict[str, str]:
    """The player arguments that list a video's streams.

    ``pt`` is the player token to keep, if the player already has one.
    """

    base_url = request.url_root.rstrip('/')
    formats, streams, old_streams = [], [], []
    formats_2009, streams_2009 = [], []
    for quality, (itag, size) in _FORMATS.items():
        if quality not in qualities:
            continue
        formats.append(f'{itag}/{size}/{_MINIMUM_FLASH}')
        url = base_url + video_token.video_url(video_id, quality, container='flv', pt=pt)
        old_streams.append(f'{itag}|{url}||')
        formats_2009.append(f'{itag}/0/{_MINIMUM_FLASH}')
        streams_2009.append(f'{itag}|{url}')
        streams.append(urlencode({
            'url': url,
            'type': 'video/x-flv',
            'quality': quality,
            'itag': itag,
        }, quote_via=quote))
    return {
        'fmt_list': ','.join(formats),
        # "itag|URL|RTMP server|fallback host", the only list 2010 and 2011 know
        'fmt_stream_map': ','.join(old_streams),
        'url_encoded_fmt_stream_map': ','.join(streams),
        # The only lists 2009 knows. The second field is a bitrate, not a size, and any
        # but zero makes the player take 360p for "large".
        'fmt_map': ','.join(formats_2009),
        'fmt_url_map': ','.join(streams_2009),
        # The player only uses the streams while it holds a token younger than five hours.
        'token': '1',
        'timestamp': str(int(datetime.now().timestamp())),
        # Don't report each play to /get_video
        'no_get_video_log': '1',
    }


def player_args(video_id: str, qualities: list[str], title: str = '', author: str = '') -> dict:
    """Arguments that differ from, or add to, the HTML5 player's."""

    pt = video_token.player_token(video_id) if video_token.enabled() else ''
    return {
        **stream_args(video_id, qualities, pt),
        # The player sends this along when it asks for get_video_info
        **({'authkey': video_token.page_token(video_id, pt)} if pt else {}),
        'title': title,
        'author': author,
        'fexp': _NO_TAG_STREAMING,
        # Where the player looks for get_video_info, watch pages, channels, ...
        'BASE_YT_URL': request.url_root,
        'ssl': '1' if request.is_secure else '0',
    }


# Add-on SWFs that are no longer online; the player would only fail to load them.
MODULE_ARGS = ('cc_module', 'cc3_module', 'endscreen_module')


def video_info(video_id: str, qualities: list[str], title: str, author: str, length_seconds: int,
               pt: str = '') -> str:
    """Body of a successful ``/get_video_info`` reply."""

    return urlencode({
        'status': 'ok',
        'video_id': video_id,
        'title': title,
        'author': author,
        'length_seconds': length_seconds,
        **stream_args(video_id, qualities, pt),
    })


def video_info_error(reason: str) -> str:
    return urlencode({'status': 'fail', 'errorcode': 100, 'reason': reason})
