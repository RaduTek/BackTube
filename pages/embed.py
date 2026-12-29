"""The player on its own, for iframes on other sites: ``/embed/<video_id>``.

``version`` picks the layout whose player to show. It is part of the URL because
browsers often keep our cookies from a page inside another site's frame.
"""

import re

from flask import render_template, request
from werkzeug.exceptions import HTTPException

from helpers import flash
from helpers.flags import get_layout, use_layout
from helpers.innertube.watch import get_watch_data, get_watch_related
from helpers.parsers import parse_start_time, truthy
from helpers.player import get_player_data
from logger import logger

_VIDEO_ID = re.compile(r'[A-Za-z0-9_-]{11}')


def _error(message: str, code: int):
    return render_template('embed.html.j2', layout=get_layout(), error=message), code


def _related_videos(video_id: str) -> list:
    """The videos to suggest at the end. The player works without them."""

    if request.args.get('rel') == '0':
        return []
    try:
        return get_watch_related(video_id)['related']
    except Exception:
        logger.exception(f"No related videos for the embedded player of {video_id}")
        return []


def embed_page(video_id: str):
    use_layout(request.args.get('version', ''))
    if not _VIDEO_ID.fullmatch(video_id):
        return _error('This video does not exist.', 404)

    player_args = {
        'el': 'embedded',
        'fs': '1',
        # Whether the player's links to this server use HTTPS
        'ssl': '1' if request.is_secure else '0',
        'iurl': f'https://i.ytimg.com/vi/{video_id}/hqdefault.jpg',
        'rel': '0' if request.args.get('rel') == '0' else '1',
    }
    if start := parse_start_time(request.args.get('start')):
        player_args['start'] = str(start)

    try:
        data = get_watch_data(video_id)
        player = get_player_data(
            video_id,
            autoplay=truthy(request.args.get('autoplay')),
            watch_data=data,
            related_videos=_related_videos(video_id),
            player_config={'attrs': {'width': '100%', 'height': '100%', 'id': 'movie_player'}},
            player_args=player_args,
            use_flash=flash.wants_flash(),
        )
    except HTTPException as error:
        return _error(error.description or error.name, error.code or 500)
    except Exception:
        # The usual error page would fill the frame with a whole site
        logger.exception(f"Could not embed {video_id}")
        return _error('This video is unavailable right now.', 500)

    return render_template('embed.html.j2', layout=get_layout(), title=data['video']['title'], player=player)
