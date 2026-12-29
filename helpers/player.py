import os
from datetime import datetime
from pathlib import Path
from flask import Response, request, redirect
from typing import TypedDict
from urllib.parse import urlencode, quote
from werkzeug.datastructures import MultiDict
from yt_dlp import YoutubeDL

from config import config
from . import flash, flv, video_token
from .flags import get_layout, url_layout
from .innertube import FeedItem
from .innertube.watch import WatchPageData
from .store import media as media_store
from .parsers import parse_duration_seconds, truthy
from logger import logger


def forbidden() -> Response:
    """The answer to a video URL without a valid token."""

    return Response('This video URL is invalid or has expired', 403, mimetype='text/plain')


def _redirect_to_media(video_id: str, file_name: str, params: MultiDict):
    """Send the client of a ``/get_video`` request to a downloaded media file."""

    path = (Path(video_id) / file_name).as_posix()
    return redirect(video_token.media_url(path, params.get('pt', '')), code=302)


def _media_abs_path(video_id: str, file_name: str) -> str:
    """Absolute on-disk path of a downloaded media file."""

    return str(Path(config.cache_dir) / 'media' / video_id / file_name)


QUALITY_TAGS = ['hd1080', 'hd720', 'highres', 'large', 'medium', 'small', 'light']


QUALITY_FORMAT_MAP: dict[str, list[str]] = {
    'hd1080': ['137', '140'],
    'hd720': ['136', '140'],
    'large': ['135', '140'],
    'medium': ['134', '140'],
    'small': ['133', '139'],
    'light': ['160', '139'],
}
QUALITY_FALLBACK_ORDER = [
    tag for tag in QUALITY_TAGS if tag in QUALITY_FORMAT_MAP
]

# Audio-only qualities (YouTube Music): a single AAC/M4A itag each, served
# without muxing. ``fallback`` walks down this order like the video tags do.
AUDIO_QUALITY_FORMAT_MAP: dict[str, str] = {
    'audio_high': '140',  # AAC ~128 kbps
    'audio_low': '139',   # AAC ~48 kbps
}
AUDIO_QUALITY_ORDER = list(AUDIO_QUALITY_FORMAT_MAP)


# The 2012 HTML5 player, for the layouts up to 2012. Those before it have their own template and
# add a stylesheet to this one (html5-player.css)
PLAYER_ASSETS = {
    'html': '/html5_player_template',
    'css': 'https://s.ytimg.com/yt/cssbin/www-player-vfl0xKiwZ.css',
    'js': 'https://s.ytimg.com/yt/jsbin/html5player-vflJXrXGC.js',
}

# The HTML5 player of May 2013. The template comes from the layout.
PLAYER_ASSETS_2013 = {
    'html': '/html5_player_template',
    'css': 'https://s.ytimg.com/yts/cssbin/www-player-vflrQzcum.css',
    'js': 'https://s.ytimg.com/yts/jsbin/html5player-vflVIZGSn.js',
}


def _player_assets() -> dict[str, str]:
    is_2013 = get_layout() == '2013'
    assets = dict(PLAYER_ASSETS_2013 if is_2013 else PLAYER_ASSETS)
    if version := url_layout():
        # The player's own request for the template can't tell otherwise
        assets['html'] += f'?version={version}'
    return assets


class StreamFormat(TypedDict):
    url: str
    type: str
    quality: str
    itag: str


class PlayerConfig(TypedDict):
    assets: dict


# Per-format fields we keep in the media store -- enough to resolve an itag to its
# original-language variant without persisting the (large, URL-bearing) raw dict.
_FORMAT_FIELDS = ('format_id', 'format_note', 'language_preference', 'language')


def ytdlinfo_generator(video_id: str) -> dict:
    ytdl = YoutubeDL()

    logger.info(f"Getting info for video_id: {video_id} with yt_dlp")
    info = ytdl.extract_info(f"https://youtube.com/watch?v={video_id}", download=False)
    return dict(info)


def _formats_from_info(info: dict) -> list[dict]:
    """Reduce a raw yt-dlp info dict to the enriched per-format metadata we store."""

    formats: list[dict] = []
    for fmt in info.get('formats', []) or []:
        format_id = fmt.get('format_id')
        if format_id is None:
            continue
        formats.append({
            key: fmt.get(key)
            for key in _FORMAT_FIELDS
            if fmt.get(key) is not None
        } | {'format_id': str(format_id)})
    return formats


def get_media_formats(video_id: str) -> list[dict]:
    """Return the enriched format list for a video, fetching+persisting on a miss."""

    formats = media_store.get_formats(video_id)
    if formats is None:
        formats = _formats_from_info(ytdlinfo_generator(video_id))
        media_store.set_formats(video_id, formats)
    return formats


def _resolve_format_id(
        requested_id: str,
        formats: list[dict],
    ) -> str | None:
    """Resolve an itag to its original-audio variant, when necessary."""

    available_ids = [str(fmt.get('format_id')) for fmt in formats]

    if requested_id in available_ids:
        return requested_id

    variant_prefix = f'{requested_id}-'
    variant_ids = {
        format_id
        for format_id in available_ids
        if format_id.startswith(variant_prefix)
        and format_id[len(variant_prefix):].isdigit()
    }
    if not variant_ids:
        return None

    original_variants = []
    for format_info in formats:
        format_id = str(format_info.get('format_id', ''))
        if format_id not in variant_ids:
            continue

        format_note = str(format_info.get('format_note', '')).lower()
        language_preference = format_info.get('language_preference')
        is_preferred_language = (
            isinstance(language_preference, (int, float))
            and language_preference >= 0
        )

        if is_preferred_language or 'original' in format_note:
            original_variants.append(format_info)

    if not original_variants:
        return None

    original = max(
        original_variants,
        key=lambda format_info: (
            format_info.get('language_preference')
            if isinstance(format_info.get('language_preference'), (int, float))
            else -1,
            '(default)' in str(format_info.get('format_note', '')).lower(),
        ),
    )
    logger.debug(
        f"Resolved audio format {requested_id} to original-language track "
        f"{original['format_id']} (language: {original.get('language') or 'unknown'})"
    )
    return str(original['format_id'])


def _qualities_to_try(quality: str, fallback: bool) -> list[str]:
    if quality not in QUALITY_FORMAT_MAP:
        return []
    start = QUALITY_FALLBACK_ORDER.index(quality)
    if fallback:
        return QUALITY_FALLBACK_ORDER[start:]
    return [quality]


def _select_formats_for_quality(
    quality: str,
    formats: list[dict],
) -> tuple[list[str], list[str]]:
    selected_formats: list[str] = []
    missing_formats: list[str] = []
    for requested_format in QUALITY_FORMAT_MAP[quality]:
        selected_format = _resolve_format_id(
            requested_format,
            formats,
        )
        if selected_format:
            selected_formats.append(selected_format)
        else:
            missing_formats.append(requested_format)
    return selected_formats, missing_formats


def build_stream_map(formats: list[StreamFormat]) -> str:
    streams = []

    for fmt in formats:
        params = dict(fmt)

        stream = urlencode(
            params,
            quote_via=quote
        )

        streams.append(stream)

    return ",".join(streams)


def build_related_video_map(videos: list[FeedItem]) -> str:
    """Build the legacy player `rvs` argument used by the endscreen."""

    related_videos: list[str] = []
    for video in videos:
        if video.get('type') != 'video' or not video.get('id'):
            continue

        parsed_view_count = video.get('view_count')
        view_count = (
            f'{parsed_view_count:,}'
            if parsed_view_count is not None
            else video.get('viewcount_text', '')
        )
        if view_count.lower().endswith(' views'):
            view_count = view_count[:-6].strip()

        params: dict[str, str | int] = {
            'view_count': view_count,
            'author': video.get('channel_name', ''),
            'length_seconds': parse_duration_seconds(
                video.get('length_text', '')
            ),
            'id': video['id'],
            'title': video.get('title', ''),
        }
        if not related_videos:
            params['feature_type'] = 'fvw'
            params['featured'] = 1

        related_videos.append(urlencode(params))

    return ','.join(related_videos)


def download_video(video_id, format, out_file):
    out_file = os.path.splitext(out_file)[0]

    ytdl = YoutubeDL({
        'format': format,
        'outtmpl': out_file + ".%(ext)s"
    })

    ytdl.download(f"https://youtube.com/watch?v={video_id}")


def available_qualities_from_formats(formats: list[dict]) -> list[str]:
    """Quality tags fully servable from an already-fetched format list.

    Pure/offline: reuses the cached format metadata (including the original-
    language variant resolution in ``_resolve_format_id``) without touching the
    network, so feed responses can report availability cheaply.
    """

    return [
        quality
        for quality, itags in QUALITY_FORMAT_MAP.items()
        if all(_resolve_format_id(itag, formats) for itag in itags)
    ]


def get_video_available_stream_formats(video_id: str) -> list[StreamFormat]:
    formats = get_media_formats(video_id)

    return [
        {
            'url': video_token.video_url(video_id, quality),
            'type': 'video/mp4',
            'quality': quality,
            'itag': QUALITY_FORMAT_MAP[quality],
        }
        for quality in available_qualities_from_formats(formats)
    ]


def html5_stream_args(video_id: str, related_videos: list[FeedItem]) -> dict[str, str]:
    """The arguments the HTML5 player needs to go on to another video."""

    args = {'url_encoded_fmt_stream_map': build_stream_map(get_video_available_stream_formats(video_id))}
    if related := build_related_video_map(related_videos):
        args['rvs'] = related
    return args


def _video_response(video_id: str, file_name: str, params: MultiDict):
    """Send the client to a downloaded video, as FLV with ``container=flv``.

    ``begin=<ms>`` (the Flash player seeking ahead) streams the FLV from there.
    """

    if params.get('container') != 'flv':
        return _redirect_to_media(video_id, file_name, params)

    try:
        flv_file = flv.ensure(Path(_media_abs_path(video_id, file_name)))
        begin = params.get('begin', 0, type=int)
        if begin <= 0:
            return _redirect_to_media(video_id, flv_file.name, params)
        length, chunks = flv.open_at(flv_file, begin)
    except (flv.FlvError, OSError):
        logger.exception(f"Could not serve {video_id} ({file_name}) as FLV")
        return "Could not convert the video to FLV", 500
    return Response(chunks, mimetype=flv.MIMETYPE, headers={'Content-Length': str(length)})


def get_video():
    params = video_token.video_params()
    if params is None:
        return forbidden()

    video_id = params.get('v')
    quality = params.get('q', 'medium').strip()
    fallback = truthy(params.get('fallback'))

    if not video_id:
        return "Missing video ID", 400

    if quality in AUDIO_QUALITY_FORMAT_MAP:
        return get_audio(video_id, quality, params, fallback)

    if quality not in QUALITY_TAGS:
        logger.warning(f"Unknown quality: {quality}, accepted values: {QUALITY_TAGS}")
        return f'Unknown quality: "{quality}", accepted values: {QUALITY_TAGS}', 400

    qualities = _qualities_to_try(quality, fallback)
    if not qualities:
        logger.warning(f"Unknown quality: {quality}, accepted values: {QUALITY_TAGS}")
        return f'Unknown quality: "{quality}", accepted values: {QUALITY_TAGS}', 400

    saved = media_store.get_saved(video_id)
    formats = None
    last_missing: list[str] = []

    for candidate in qualities:
        file_name = saved.get(candidate, {}).get('file')
        if file_name:
            if candidate != quality:
                logger.info(
                    f"Video {video_id} falling back from {quality} to cached {candidate} ({file_name})"
                )
            else:
                logger.info(
                    f"Video {video_id} in quality {quality} available in cache ({file_name})"
                )
            return _video_response(video_id, file_name, params)

        if formats is None:
            formats = get_media_formats(video_id)

        requested_formats = QUALITY_FORMAT_MAP[candidate]
        logger.debug(f"Quality tag {candidate} mapped to formats {requested_formats}")
        selected_formats, missing_formats = _select_formats_for_quality(
            candidate,
            formats,
        )
        logger.debug(
            f"Available formats for video {video_id}: {[f.get('format_id') for f in formats]}, "
            f"Missing formats: {missing_formats}"
        )
        last_missing = missing_formats

        if missing_formats:
            logger.warning(
                f"Missing formats for quality {candidate}: {missing_formats}"
            )
            continue

        out_file_name = f"video_{candidate}.mp4"
        out_file_full = _media_abs_path(video_id, out_file_name)
        format_string = '+'.join(selected_formats)

        if candidate != quality:
            logger.info(
                f"Falling back from {quality} to {candidate} for video {video_id}"
            )
        logger.info(
            f"Downloading video {video_id} in quality {candidate} ({format_string})..."
        )
        download_video(video_id, format_string, str(out_file_full))

        saved[candidate] = {
            'file': out_file_name,
            'type': 'video/mp4',
            'quality': candidate,
            'itags': selected_formats,
            'saved_at': int(datetime.now().timestamp()),
        }
        media_store.update_saved(video_id, candidate, saved[candidate])

        logger.info(
            f"Downloaded video {video_id} in quality {candidate} ({out_file_name})"
        )
        return _video_response(video_id, out_file_name, params)

    logger.warning(f"Missing formats for quality {quality}: {last_missing}")
    return f"Missing formats for quality {quality}: {last_missing}", 400


def available_audio_qualities_from_formats(formats: list[dict]) -> list[str]:
    """Audio-only quality tags servable from an already-fetched format list."""

    return [
        quality
        for quality, itag in AUDIO_QUALITY_FORMAT_MAP.items()
        if _resolve_format_id(itag, formats)
    ]


def get_audio(video_id: str, quality: str, params: MultiDict, fallback: bool = False):
    """Serve an audio-only M4A for ``video_id`` (download + cache on a miss)."""

    start = AUDIO_QUALITY_ORDER.index(quality)
    qualities = AUDIO_QUALITY_ORDER[start:] if fallback else [quality]
    saved = media_store.get_saved(video_id)
    formats = None

    for candidate in qualities:
        file_name = saved.get(candidate, {}).get('file')
        if file_name:
            logger.info(f"Audio {video_id} in quality {candidate} available in cache ({file_name})")
            return _redirect_to_media(video_id, file_name, params)

        if formats is None:
            formats = get_media_formats(video_id)
        format_id = _resolve_format_id(AUDIO_QUALITY_FORMAT_MAP[candidate], formats)
        if not format_id:
            logger.warning(f"Missing audio format for quality {candidate} of {video_id}")
            continue

        out_file_name = f"{candidate}.m4a"
        logger.info(f"Downloading audio {video_id} in quality {candidate} ({format_id})...")
        download_video(video_id, format_id, _media_abs_path(video_id, out_file_name))

        saved[candidate] = {
            'file': out_file_name,
            'type': 'audio/mp4',
            'quality': candidate,
            'itags': [format_id],
            'saved_at': int(datetime.now().timestamp()),
        }
        media_store.update_saved(video_id, candidate, saved[candidate])
        return _redirect_to_media(video_id, out_file_name, params)

    return f"No audio format available for quality {quality}", 400


def _flash_player_config(player_config: dict, video_id: str, watch_data: WatchPageData | dict) -> dict:
    """The HTML5 player's configuration, changed to load the Flash player."""

    video = watch_data.get('video', {})
    args = {
        name: value for name, value in player_config['args'].items()
        if name not in flash.MODULE_ARGS
    }
    args.update(flash.player_args(
        video_id,
        available_qualities_from_formats(get_media_formats(video_id)),
        title=video.get('title', ''),
        author=video.get('channel_name', ''),
    ))
    return {
        **player_config,
        'url': flash.swf_url(),
        'url_v8': '',
        'url_v9as2': '',
        'min_version': '9.0.115',
        'html5': False,
        'disable': {'html5': True, 'flash': False},
        'args': args,
    }


def get_player_data(
        video_id: str, 
        autoplay: bool = True,
        watch_data: WatchPageData | dict = {},
        related_videos: list[FeedItem] | None = None,
        config_vars: dict | None = None,
        player_config: dict | None = None,
        player_args: dict | None = None,
        use_flash: bool = False,
    ) -> dict:
    
    config_vars_final = {
        'VIDEO_ID': video_id,
        'VIDEO_USERNAME': watch_data.get('video', {}).get('channel_name', ''),
        'WIDE_PLAYER_STYLES': ['watch-wide-mode'],
    }
    config_vars_final.update(config_vars or {})

    length_seconds = parse_duration_seconds(
        watch_data.get('video', {}).get('duration', '0:0')
    )
    url_encoded_fmt_stream_map = build_stream_map(get_video_available_stream_formats(video_id))
    timestamp = int(datetime.now().timestamp())
    related_video_map = build_related_video_map(related_videos or [])

    player_config_final = {
        'assets': _player_assets(),
        'url': 'https://s.ytimg.com/yt/swfbin/watch_as3-vflqsO0OE.swf',
        'url_v8': 'https://s.ytimg.com/yt/swfbin/cps-vflMfscHD.swf',
        'url_v9as2': 'https://s.ytimg.com/yt/swfbin/cps-vflMfscHD.swf',
        'min_version': '8.0.0',
        'args': {
            # 'ttsurl': '',
            # 'fexp': '906717,919701,911613',
            'enablecsi': '1',
            'allow_embed': 1,
            # 'rvs': '',
            # 'is_doubleclick_tracked': '1',
            # 'rmktEnabled': False,
            'account_playback_token': '',
            'autohide': '2',
            'autoplay': '1' if autoplay else '0',
            'csi_page_type': 'watch5',
            'keywords': '',
            'cr': 'US',
            'cc3_module': 'https://s.ytimg.com/yt/swfbin/subtitles3_module-vflGQbvIG.swf',
            'p_s': '',
            'focEnabled': False,
            # 'fmt_list': ''
            'length_seconds': length_seconds,
            # 'feature': 'topics',
            'enablejsapi': '1',
            'theme': 'tlb',
            # 'tk': '',
            # 'plid': '',
            'cc_font': 'Arial Unicode MS, arial, verdana, _sans',
            # 'sdetail': 'f:topics, p:/topic/topic_id',
            'url_encoded_fmt_stream_map': url_encoded_fmt_stream_map,
            'sourceid': 'y',
            'timestamp': timestamp,
            'cc_asr': 1,
            # Whether the player's links to this server use HTTPS. The page corrects it: behind
            # a proxy, only the browser knows.
            'ssl': '1' if request.is_secure else '0',
            'showpopout': 1,
            'hl': 'en_US',
            'tmi': '1',
            'no_get_video_log': '1',
            'cc_module': 'https://s.ytimg.com/yt/swfbin/subtitle_module-vfl_ihIUi.swf',
            'endscreen_module': 'https://s.ytimg.com/yt/swfbin/endscreen-vflm8ac_r.swf',
            'supersizefeatured': '1',
            'vq': 'auto',
            'referrer': f'https://www.youtube.com/watch?v={video_id}',
            'video_id': video_id,
            # 'sendtmp': '1',
            # 'sk': '',
            # 't': '',
        },
        'params': {
            'allowscriptaccess': 'always',
            'allowfullscreen': 'true',
            'bgcolor': '#000000',
        },
        'attrs': {
            'width': 640,
            'height': 390,
            'id': 'movie_player',
        },
        'html5': True,
        'disable': {
            'html5': False,
            'flash': False,
        }
    }
    if get_layout() == '2013':
        # The 2013 stylesheet sizes the player, also after "Large player".
        del player_config_final['attrs']['width'], player_config_final['attrs']['height']
    if related_video_map:
        player_config_final['args']['rvs'] = related_video_map

    player_config_final.update(player_config or {})
    if player_args:
        player_config_final['args'].update(player_args)

    flash_config = _flash_player_config(player_config_final, video_id, watch_data)

    return {
        'video_id': video_id,
        'config_vars': config_vars_final,
        'player_config': flash_config if use_flash else player_config_final,
        # What the page switches to in a browser that can't play the HTML5 player's MP4s
        'fallback_config': None if use_flash else flash_config,
    }
