import re
from urllib.parse import parse_qs, quote, unquote, urlencode, urlparse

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


def local_url(url: str) -> str:
    """This server's page for a YouTube video, playlist or channel URL; '' for any other."""

    try:
        parsed = urlparse(url)
        host = (parsed.hostname or '').removeprefix('www.').removeprefix('m.')
    except ValueError:
        return ''
    query = {key: values[0] for key, values in parse_qs(parsed.query).items()}
    path = [unquote(part) for part in parsed.path.split('/') if part]

    video_id = ''
    if host == 'youtu.be' and len(path) == 1:
        video_id = path[0]
    elif host != 'youtube.com':
        return ''
    elif path == ['watch']:
        video_id = query.get('v', '')
    elif len(path) == 2 and path[0] in ('shorts', 'live', 'embed', 'v'):
        video_id = path[1]
    elif path == ['playlist'] and query.get('list') and not is_mix_playlist(query['list']):
        return f'/playlist?{urlencode({"list": query["list"]})}'
    elif len(path) == 2 and path[0] == 'channel':
        return channel_url(quote(path[1], safe=''))
    elif len(path) == 2 and path[0] in ('user', 'c'):
        return user_url(quote(path[1], safe=''))
    elif len(path) == 1 and len(path[0]) > 1 and path[0].startswith('@'):
        return user_url(quote(path[0][1:], safe=''))

    if not re.fullmatch(r'[\w-]{11}', video_id, re.ASCII):
        return ''
    kept = {key: query[key] for key in ('list', 'index', 't') if key in query}
    return f'/watch?{urlencode({"v": video_id, **kept})}'


def is_mix_playlist(playlist_id: str) -> bool:
    """YouTube Mixes (auto-generated radio queues, ``RD…`` ids) have no playlist
    page. ``RDCLAK…`` ids are YouTube Music album playlists, which do."""

    return playlist_id.startswith('RD') and not playlist_id.startswith('RDCLAK')
