"""GData-style builders for the YouTube Music feeds (``/feeds/api/music``).

Turns the normalized dicts from :mod:`helpers.innertube.music` into the flat
dicts the ``templates/api/music/*.xml.j2`` macros render: absolute feed links,
thumbnail sets and ``<media:content>`` stream descriptors.

Playback: every song advertises audio-only M4A streams (``/get_video`` with
``q=audio_high|audio_low``); music videos (``video_type`` OMV/UGC/...) also
advertise the regular muxed video qualities.
"""

import re
from datetime import datetime, timezone

from helpers import video_token
from helpers.gdata.streams import build_media_contents
from helpers.innertube.music import is_video_track
from helpers.links import video_thumbnail_url
from helpers.parsers import datetime_to_iso8601, parse_published_at, timestamp_to_iso8601
from helpers.player import AUDIO_QUALITY_FORMAT_MAP, available_audio_qualities_from_formats
from helpers.store import media as media_store


MUSIC_NS = 'urn:backtube:music'

# Legacy-ish itag numbers advertised as yt:format for the audio streams.
AUDIO_ITAG = {quality: int(itag) for quality, itag in AUDIO_QUALITY_FORMAT_MAP.items()}

VIDEO_TYPE_NAMES = {
    'ATV': 'song',
    'OMV': 'official_video',
    'UGC': 'user_video',
    'OFFICIAL_SOURCE_MUSIC': 'official_source',
    'PODCAST_EPISODE': 'podcast_episode',
}

_THUMB_SIZES = [('large', 544), ('medium', 226), ('default', 120)]


def _now_iso() -> str:
    return datetime_to_iso8601(datetime.now(timezone.utc))


def _iso_date(value: str) -> str:
    """ISO-8601 for YT Music's ``publishDate`` (full ISO or relative text)."""

    if not value:
        return ''
    try:
        return datetime_to_iso8601(datetime.fromisoformat(value))
    except ValueError:
        return datetime_to_iso8601(parse_published_at(value))


def music_thumbnails(url: str, video_id: str = '') -> list[dict]:
    """A small set of thumbnail sizes for an art URL (square for album art)."""

    if url and 'googleusercontent.com' in url and re.search(r'=w\d+-h\d+', url):
        return [
            {
                'name': name,
                'url': re.sub(r'=w\d+-h\d+', f'=w{size}-h{size}', url),
                'width': size,
                'height': size,
            }
            for name, size in _THUMB_SIZES
        ]
    if video_id:
        return [
            {'name': 'hqdefault', 'url': url or video_thumbnail_url(video_id, hq=True), 'width': 480, 'height': 360},
            {'name': 'default', 'url': video_thumbnail_url(video_id), 'width': 120, 'height': 90},
        ]
    if url:
        return [{'name': 'default', 'url': url, 'width': 0, 'height': 0}]
    return []


def audio_contents(video_id: str, requested_itags: list[int] | None = None) -> list[dict]:
    """``<media:content>`` descriptors for the audio-only streams.

    Audio is filtered by ``format`` only when the client explicitly asked for
    an audio itag (139/140); legacy video itag lists leave audio untouched.
    """

    formats = media_store.get_formats(video_id)
    available = (
        available_audio_qualities_from_formats(formats)
        if formats is not None
        else list(AUDIO_QUALITY_FORMAT_MAP)
    )
    wanted_audio = {
        itag for itag in (requested_itags or []) if itag in AUDIO_ITAG.values()
    }
    contents = []
    for quality in AUDIO_QUALITY_FORMAT_MAP:
        itag = AUDIO_ITAG[quality]
        if quality not in available or (wanted_audio and itag not in wanted_audio):
            continue
        contents.append({
            'url': video_token.video_url(video_id, quality),
            'type': 'audio/mp4',
            'medium': 'audio',
            'quality': quality,
            'yt_format': itag,
            'is_default': False,
        })
    if contents:
        contents[0]['is_default'] = True
    return contents


def _ref_list(refs: list[dict] | None) -> list[dict]:
    return [ref for ref in (refs or []) if ref and ref.get('name')]


def build_song(
    song: dict,
    *,
    requested_itags: list[int] | None = None,
    updated: str = '',
    position: int | None = None,
) -> dict:
    video_id = song['id']
    video_type = song.get('video_type', '')
    is_video = is_video_track(video_type)

    media = audio_contents(video_id, requested_itags)
    if is_video:
        videos = build_media_contents(video_id, requested_itags)
        for content in videos:
            content['medium'] = 'video'
            content['is_default'] = False
        media.extend(videos)

    published = _iso_date(song.get('published_date', ''))
    if not published and song.get('year'):
        published = f"{song['year']}-01-01T00:00:00.000Z"

    return {
        **song,
        'artists': _ref_list(song.get('artists')),
        'album': song.get('album') if (song.get('album') or {}).get('id') else None,
        'video_type_name': VIDEO_TYPE_NAMES.get(video_type, video_type.lower() or 'song'),
        'is_video': is_video,
        'media_contents': media,
        'thumbnails': music_thumbnails(song.get('thumbnail_url', ''), video_id if is_video else ''),
        'published': published,
        'updated': updated or published or _now_iso(),
        'position': position,
    }


def build_artist(artist: dict, *, updated: str = '') -> dict:
    return {
        **artist,
        'thumbnails': music_thumbnails(artist.get('thumbnail_url', '')),
        'updated': updated or (
            timestamp_to_iso8601(artist['fetched_at']) if artist.get('fetched_at') else _now_iso()
        ),
    }


def build_album(album: dict, *, updated: str = '') -> dict:
    year = album.get('year', '')
    return {
        **album,
        'artists': _ref_list(album.get('artists')),
        'album_type': album.get('album_type') or album.get('kind') or 'Album',
        'thumbnails': music_thumbnails(album.get('thumbnail_url', '')),
        'published': f'{year}-01-01T00:00:00.000Z' if year else '',
        'updated': updated or (
            timestamp_to_iso8601(album['fetched_at']) if album.get('fetched_at') else _now_iso()
        ),
    }


def build_playlist(playlist: dict, *, updated: str = '') -> dict:
    author = playlist.get('author') or {}
    return {
        **playlist,
        'author': author if author.get('name') else {'id': '', 'name': 'YouTube Music'},
        'thumbnails': music_thumbnails(playlist.get('thumbnail_url', '')),
        'updated': updated or (
            timestamp_to_iso8601(playlist['fetched_at']) if playlist.get('fetched_at') else _now_iso()
        ),
    }


def build_item(item: dict, *, requested_itags: list[int] | None = None, updated: str = '') -> dict:
    """Dispatch a mixed-type item (artist page carousels) to its builder."""

    kind = item.get('type')
    if kind == 'song':
        return build_song(item, requested_itags=requested_itags, updated=updated)
    if kind == 'artist':
        return build_artist(item, updated=updated)
    if kind == 'album':
        return build_album(item, updated=updated)
    return build_playlist(item, updated=updated)
