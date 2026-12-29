"""``/share_ajax``: what YouTube's scripts show under a video's Share button."""

from flask import render_template, request

from helpers import share
from helpers.flags import LAYOUTS, get_layout
from helpers.parsers import truthy
from helpers.store import video as video_store

# The scripts fill in the placeholders
IFRAME_CODE = '<iframe width="__width__" height="__height__" src="__url__" frameborder="0" allowfullscreen></iframe>'


def _template(name: str) -> str:
    """The 2013 watch page asks for the panel of its time with ``new_share``."""

    return f'_share/{name}{"_2013" if truthy(request.args.get("new_share")) else ""}.html.j2'


def _title(video_id: str) -> str:
    video = video_store.get(video_id)
    return (video.title if video else '') or ''


def _share_box(video_id: str) -> dict:
    title = _title(video_id)
    if request.args.get('panel_type') == 'share_bar':
        name = '_share/bar.html.j2'  # inside the 2013 player, when embedded
    else:
        name = _template('box')
    watch_url = share.watch_url(video_id)
    return {
        'share_html': render_template(
            name,
            watch_url=watch_url,
            services=share.services(video_id, title),
            email_url=share.email_url(video_id, title),
        ),
        'url_short': watch_url,
        # Behind the checkbox that used to ask for the long URL
        'url_long': share.youtube_url(video_id),
        'lang': 'en',
    }


def _embed_box(video_id: str) -> dict:
    return {
        'embed_html': render_template(_template('embed'), layouts=LAYOUTS, layout=get_layout()),
        'iframe_code': IFRAME_CODE,
        'iframe_url': share.embed_url(video_id),
    }


def share_ajax():
    video_id = request.args.get('video_id', '').strip()
    if not video_id:
        return 'Missing video ID', 400
    if request.args.get('action_get_share_box') == '1':
        return _share_box(video_id)
    if request.args.get('action_get_embed') == '1':
        return _embed_box(video_id)
    return 'Invalid request', 400
