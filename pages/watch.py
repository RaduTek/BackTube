from flask import Response, request, render_template
from werkzeug.exceptions import HTTPException

from . import get_preferred_template
from helpers import flash, library
from helpers.flags import get_layout
from helpers.pager import create_pager_props
from helpers.parsers import parse_count, parse_duration_seconds, parse_start_time
from helpers.player import available_qualities_from_formats, get_media_formats, get_player_data, html5_stream_args, prepare_page_playback
from helpers.innertube.channel import get_channel_data
from helpers.innertube.playlist import (
    get_playlist_hud_data,
    get_playlist_video_info,
)
from helpers.innertube.watch import get_watch_comments, get_watch_data, get_watch_related, WatchPageData
from helpers.store import layouts as layouts_store
from helpers.store import views as views_store
from logger import logger


def _get_pager_for_comments(data: WatchPageData, page: int = 1):
    video = data['video']
    video_id = video['video_id']

    total_comments = parse_count(
        video['comments_count_text'],
        default=0,
    )

    per_page_count = 20
    window_size = 7

    def _get_all_comments_link(p):
        return f'/all_comments?v={video_id}&p={p}' if p > 1 else f'/all_comments?v={video_id}'
    
    total = total_comments // per_page_count if total_comments >= 0 else page + window_size

    return create_pager_props(page, total, _get_all_comments_link, window_size=window_size)


def _xml_ajax_response(html_content: str) -> Response:
    cdata = html_content.replace(']]>', ']]]]><![CDATA[>')
    body = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<root>'
        '<return_code>0</return_code>'
        f'<html_content><![CDATA[{cdata}]]></html_content>'
        '</root>'
    )
    return Response(body, content_type='text/xml; charset=utf-8')


def watch_page():
    video_id = request.args.get("v", '')
    playlist_id = request.args.get('list', '').strip()
    playlist_index = request.args.get('index', type=int)
    nocache = request.args.get('nocache', 'x') != 'x'
    
    prepare_page_playback(video_id)  # it takes a while, so start before the page's own requests
    data = get_watch_data(video_id, nocache=nocache)
    related = get_watch_related(video_id)
    comments = library.with_local_comments(video_id, get_watch_comments(video_id, page=1))
    comments_pager = _get_pager_for_comments(data, page=1)

    playlist_hud = None
    if playlist_id:
        try:
            playlist_hud = get_playlist_hud_data(
                playlist_id,
                video_id,
                requested_index=playlist_index,
            )
        except (IndexError, ValueError):
            playlist_hud = None

    player_args = {}
    if start := parse_start_time(request.args.get('t')):
        player_args['start'] = str(start)
    if playlist_hud:
        player_args |= {
            'list': playlist_id,
            'playlist_id': playlist_id,
            'index': str(playlist_hud['current_position'] - 1),
        }

    player = get_player_data(
        video_id,
        watch_data=data,
        related_videos=related['related'],
        player_args=player_args,
        use_flash=flash.wants_flash(),
    )

    # the other layouts load their statistics when they are opened
    backtube_views = views_store.video_views(video_id) if get_layout() == '2009' else None

    html = render_template(
        get_preferred_template('watch'), 
        video_id=video_id, 
        data=data,
        related=related,
        comments=comments,
        comments_pager=comments_pager,
        player=player,
        playlist_hud=playlist_hud,
        backtube_views=backtube_views,
    )
    if request.method == 'GET':  # not HEAD
        layouts_store.record_view(get_layout())
    return html


def _related_videos(video_id: str) -> list:
    """What the player suggests at the end. It works without them."""

    try:
        return get_watch_related(video_id)['related']
    except Exception:
        logger.exception(f"No related videos for the player of {video_id}")
        return []


def get_video_info():
    """A player's request for a video's details and (fresh) stream URLs.

    The Flash player asks again for its own video, the HTML5 player only (``html5=1``) for
    another one, such as a related video in an embedded player. Anyone gets what the
    video's own page would give them: URLs for this visitor, signed if signing is on.
    """

    video_id = request.args.get('video_id', '')
    if not video_id:
        body = flash.video_info_error('Missing video ID')
    else:
        try:
            video = get_watch_data(video_id)['video']
            if request.args.get('html5') == '1':
                streams = html5_stream_args(video_id, _related_videos(video_id))
            else:
                qualities = available_qualities_from_formats(get_media_formats(video_id))
                streams = flash.stream_args(video_id, qualities)
            body = flash.video_info(
                video_id,
                title=video.get('title', ''),
                author=video.get('channel_name', ''),
                length_seconds=parse_duration_seconds(video.get('duration', '0:0')),
                streams=streams,
            )
        except HTTPException as error:
            body = flash.video_info_error(error.description or error.name)
    return Response(body, content_type='application/x-www-form-urlencoded; charset=utf-8')


def related_ajax():
    video_id = request.args.get("video_id", '')

    data = get_watch_related(video_id, page=2)

    return { 
        'html': render_template(
            get_preferred_template('related_ajax'), 
            video_id=video_id, 
            data=data,
        ) 
    }


def comments_ajax():
    """The next comments, for "Show more" on the 2013 watch page.

    Its script doesn't say which page it wants, only the data-id of the last comment
    shown, so the layout starts those with the page number: "<page>.<comment ID>".
    """

    video_id = request.args.get('v', '')
    last_page = request.args.get('last_comment_id', '').split('.')[0]
    if not video_id or not last_page.isdigit():
        return _xml_ajax_response('')

    page = int(last_page) + 1
    try:
        comments = get_watch_comments(video_id, page)
    except IndexError:
        return _xml_ajax_response('')
    return _xml_ajax_response(
        render_template('2013/comments_ajax.html.j2', comments=comments, page=page)
        if comments['comments'] else ''
    )


def statistics_ajax():
    """The video's numbers, for the statistics button of the watch pages."""

    video_id = request.args.get('v', '')
    if not video_id:
        return _xml_ajax_response(''), 400

    return _xml_ajax_response(
        render_template(
            '_watch_stats.html.j2',
            data=get_watch_data(video_id),
            backtube_views=views_store.video_views(video_id),
        )
    )


def channel_videos_ajax():
    channel_id = request.args.get('user_id', '').strip()
    current_video_id = request.args.get('video_id', '').strip()
    if not channel_id:
        return {'html_content': ''}, 400

    data = get_channel_data(channel_id)
    videos_feed = next(
        (
            feed
            for feed in data['feeds']
            if feed['feed_type'] == 'videos'
        ),
        None,
    )
    videos = [
        video
        for video in (videos_feed or {}).get('items', [])
        if video['type'] == 'video'
        and video['id'] != current_video_id
    ][:30]
    videos_per_slide = 5
    video_slides = [
        videos[index:index + videos_per_slide]
        for index in range(0, len(videos), videos_per_slide)
    ] or [[]]

    return _xml_ajax_response(
        render_template(
            get_preferred_template('watch_ajax'),
            channel=data['channel'],
            video_slides=video_slides,
        )
    )


def playlist_video_info_ajax():
    video_ids = [
        video_id
        for video_id in request.form.get('video_ids', '').split(',')
        if video_id
    ][:300]
    return {'data': get_playlist_video_info(video_ids)}


def all_comments_page():
    video_id = request.args.get('v', '')
    page = request.args.get('p', 1, type=int)
    nocache = request.args.get('nocache', 'x') != 'x'

    data = get_watch_data(video_id, nocache=nocache)
    comments = library.with_local_comments(video_id, get_watch_comments(video_id, page), page)
    pager = _get_pager_for_comments(data, page)

    return render_template(
        get_preferred_template('all_comments'), 
        video_id=video_id, 
        data=data,
        comments=comments,
        pager=pager,
    )
