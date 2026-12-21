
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
