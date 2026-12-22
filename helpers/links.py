from urllib.parse import urlparse

from config import config
from helpers.proxy import is_allowed_proxy_host


PROFILE_IMAGE_HOSTS = {'yt3.googleusercontent.com', 'yt3.ggpht.com'}


def channel_url(channel_id: str) -> str:
    if len(channel_id) == 0:
        return ''
    
    return f'/channel/{channel_id}'


def video_url(video_id: str, playlist_id: str | None = None) -> str:
    if playlist_id:
        return f'/watch?v={video_id}&list={playlist_id}'

    return f'/watch?v={video_id}'


def video_thumbnail_url(video_id: str, hq: bool = False) -> str:
    if hq:
        return f'//i.ytimg.com/vi/{video_id}/hqdefault.jpg'
    return f'//i.ytimg.com/vi/{video_id}/default.jpg'


def profile_image_url(url: str | None) -> str:
    """Return a channel's profile image through the proxy, if it may fetch it.

    Google refuses these images to some browsers, and has them on HTTPS only, which
    old browsers can't load.
    """

    if url and config.enable_proxy and urlparse(url).hostname in PROFILE_IMAGE_HOSTS:
        if is_allowed_proxy_host(urlparse(url).hostname):
            return f'/proxy/{url}'
    return url or ''


def http_url(url: str) -> str:
    """Return an absolute HTTP URL for XML/API consumers."""
    if not url:
        return ''
    if url.startswith('//'):
        return f'http:{url}'
    if url.startswith('https://'):
        return f'http://{url[len("https://"):]}'
    return url


def user_url(user_id: str) -> str:
    if not user_id or len(user_id) == 0:
        return ''
    
    return f'/user/{user_id}'


def is_mix_playlist(playlist_id: str) -> bool:
    """YouTube Mixes (auto-generated radio queues, ``RD…`` ids) have no playlist
    page. ``RDCLAK…`` ids are YouTube Music album playlists, which do."""

    return playlist_id.startswith('RD') and not playlist_id.startswith('RDCLAK')
