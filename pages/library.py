"""The pages of signed-in users, and the requests of YouTube's scripts that change what is on
them: likes, "Add to", subscriptions and comments. See ``helpers/library.py``."""

import math
from functools import wraps
from urllib.parse import parse_qsl, quote, urlencode, urlsplit

from flask import Response, abort, redirect, render_template, request
from markupsafe import escape

from helpers import accounts, library
from helpers.flags import get_layout
from helpers.innertube.channel import CHANNEL_VIDEOS_PAGE_SIZE, get_channel_videos_page
from helpers.pager import create_pager_props
from helpers.parsers import parse_count, parse_int
from helpers.store import channel as channel_store
from helpers.store import history as history_store
from helpers.store import library as library_store
from logger import logger

from . import get_preferred_template
from .backtube import local_url

PAGE_SIZE = 50
# The scripts call it that, and send it with everything that changes something
TOKEN_FIELD = 'session_token'
SIGN_IN = 'Sign in to do that.'
EXPIRED = 'This page has expired. Reload it and try again.'
FAILED = 'Something went wrong. Try again later.'


# --- answers to scripts ---------------------------------------------------------------

def xml_response(return_code: int = 0, **values) -> Response:
    """The XML that YouTube's scripts expect. Anything but a ``return_code`` of 0 is an error."""

    fields = ''.join(
        f'<{name}><![CDATA[{str(value).replace("]]>", "]]]]><![CDATA[>")}]]></{name}>'
        for name, value in values.items()
    )
    return Response(
        f'<?xml version="1.0" encoding="UTF-8"?><root><return_code>{return_code}</return_code>{fields}</root>',
        content_type='text/xml; charset=utf-8',
    )


def _xml_error(message: str) -> Response:
    return xml_response(1, error_message=escape(message))


def _json_error(message: str):
    return {'errors': [str(escape(message))]}, 400


def _action(error):
    """Make a view for signed-in users, whose problems are answered with ``error(message)``."""

    def decorate(view):
        @wraps(view)
        def wrapped():
            user = accounts.current_user()
            if not user:
                return error(SIGN_IN)
            if request.method == 'POST' and not accounts.is_csrf_token(request.form.get(TOKEN_FIELD, ''), 'ajax'):
                return error(EXPIRED)
            try:
                return view(user)
            except library.LibraryError as problem:
                return error(str(problem))
            except Exception:
                logger.exception('library: %s failed', request.path)
                return error(FAILED)
        return wrapped
    return decorate


def _has(action: str) -> bool:
    return request.args.get(action, '') == '1'


@_action(_xml_error)
def watch_actions_ajax(user):
    """Like, dislike, or neither."""

    video_id = library.video_ids(request.args.get('video_id', ''))[0]
    if _has('action_like_video'):
        rating, message = 'like', 'You like this video.'
    elif _has('action_dislike_video'):
        rating, message = 'dislike', 'You dislike this video.'
    elif _has('action_indifferent_video'):
        rating, message = '', 'Your rating was removed.'
    else:
        raise library.LibraryError('Unknown action.')
    library_store.rate(user['_id'], video_id, rating)
    note = ' It was added to your <a href="/playlist?list=LL">liked videos</a>.' if rating == 'like' else ''
    return xml_response(html_content=f'<div class="bt-rated"><strong>{message}</strong>{note}</div>', video_id=video_id)


@_action(_xml_error)
def addto_ajax(user):
    if request.method != 'POST':
        raise library.LibraryError('Unknown action.')
    ids = library.video_ids(request.form.get('video_ids', ''))
    list_id = request.form.get('playlist_id', '')
    if _has('action_delete_from_watch_later_list'):
        library.remove_videos(user, 'WL', ids)
        return xml_response(list_id='WL')
    if _has('action_delete_from_playlist'):
        library.remove_videos(user, list_id, ids)
        return xml_response(list_id=list_id)

    if _has('action_add_to_watch_later_list'):
        list_id = 'WL'
    elif _has('action_add_to_favorites'):
        list_id = 'FL'
    elif _has('action_add_to_new_playlist'):
        list_id = library.create_playlist(user, request.form.get('new_playlist_name', ''))['_id']
    elif not _has('action_add_to_playlist'):
        raise library.LibraryError('Unknown action.')
    library.add_videos(user, list_id, ids)
    return xml_response(list_id=list_id, setvideo_id=ids[0], video_count=len(ids))


@_action(_json_error)
def playlist_ajax(user):
    """The "Add to" panel of the watch pages, and its form for a new playlist."""

    video_id = library.video_ids(request.values.get('video_id', ''))[0]
    added = ''
    if request.method == 'POST':
        playlist = library.create_playlist(user, request.form.get('new_playlist_name', ''))
        library.add_videos(user, playlist['_id'], [video_id])
        added = playlist['title']
    elif not _has('action_get_addto_panel'):
        raise library.LibraryError('Unknown action.')
    return {
        'html': render_template('_library/addto_panel.html.j2', video_id=video_id, added=added),
        'video_id': video_id,
    }


@_action(_json_error)
def masthead_lists_ajax(user):
    """The lists in the panel of the 2012 masthead."""

    lists = []
    for list_id, title in (('FL', 'Favorites'), ('WL', 'Watch Later'), ('LL', 'Likes')):
        found = library.get_list(user, list_id, 1, 1)
        lists.append({
            'id': list_id, 'title': title, 'count': found['count'],
            'video_id': found['videos'][0]['video_id'] if found['videos'] else '',
        })
    return {'html': render_template('2012/masthead_lists.html.j2', lists=lists)}


@_action(_json_error)
def subscription_ajax(user):
    if request.method != 'POST':
        raise library.LibraryError('Unknown action.')
    if _has('action_remove_subscriptions'):
        for channel_id in request.form.get('s', '').split(',')[:100]:
            library_store.unsubscribe(user['_id'], channel_id)
        return {'response': {}}

    # 2012 sends the channel as a user, in the body; 2013 as a channel, in the address
    channel_id = request.values.get('c') or request.values.get('u', '')
    if _has('action_create_subscription_to_user') or _has('action_create_subscription_to_channel'):
        library.subscribe(user, channel_id)
        return {'response': {'id': channel_id}}
    if _has('action_get_subscription_form_for_user'):
        return {'response': {'html_content': render_template('_library/subscribed_card.html.j2')}}
    raise library.LibraryError('Unknown action.')


@_action(_xml_error)
def comment_servlet(user):
    if _has('remove_comment'):
        # 2013 puts the number of the comments' page before the ID
        library.delete_comment(user, request.form.get('comment_id', '').split('.')[-1])
        return xml_response()
    if 'comment' not in request.form:
        raise library.LibraryError("That can't be done on BackTube.")
    try:
        comment = library.post_comment(user, request.form.get('video_id', ''), request.form['comment'])
    except library.LibraryError as error:
        return xml_response(1, str_code='BLOCKED' if isinstance(error, library.TooManyComments) else 'ERROR', error_message=escape(error))
    return xml_response(
        str_code='OK',
        html_content=render_template('_library/new_comment.html.j2', comment=comment).strip(),
    )


# --- pages ----------------------------------------------------------------------------

def _page(view):
    """Send visitors who aren't signed in to the login page, and keep these pages private."""

    @wraps(view)
    def wrapped(*args, **kwargs):
        user = accounts.current_user()
        if not user:
            path = request.full_path.rstrip('?') if request.method == 'GET' else request.path
            return redirect('/login?next=' + quote(path, safe='/'))
        response = view(user, *args, **kwargs)
        if isinstance(response, str):
            response = Response(response, content_type='text/html; charset=utf-8')
        response.headers['Cache-Control'] = 'no-store'
        return response
    return wrapped


# What a form did, by the ``note`` in the address it leads back to
NOTES = {'added': 'The videos were added.'}


def _with_note(url: str, note: str = '') -> str:
    """A page's address with this note instead of any other."""

    parts = urlsplit(url)
    query = [(name, value) for name, value in parse_qsl(parts.query) if name != 'note']
    query += [('note', note)] if note else []
    return parts.path + (f'?{urlencode(query)}' if query else '')


def _render(section: str, title: str, **context) -> str:
    context.setdefault('count', context['list']['count'] if 'list' in context else None)
    return render_template(
        get_preferred_template('library'), section=section, title=title,
        note=NOTES.get(request.args.get('note', '')), **context,
    )


@_page
def list_page(user, list_id: str):
    """History, liked videos, Watch Later, Favorites or a playlist of the user's own."""

    page = parse_int(request.args.get('page'), 1, minimum=1)
    try:
        found = library.get_list(user, list_id, page, PAGE_SIZE)
    except library.LibraryError:
        abort(404)
    base = '/my_history' if list_id == library.HISTORY else f'/playlist?list={list_id}'

    def page_url(number: int) -> str:
        return base + (f"{'&' if '?' in base else '?'}page={number}" if number > 1 else '')

    total = math.ceil(found['count'] / PAGE_SIZE)
    if page > max(total, 1):  # the last video on it was removed
        return redirect(page_url(max(total, 1)))
    items = library.list_items(found['videos'])
    playable = list_id != library.HISTORY
    for position, item in enumerate(items, found['start'] + 1):
        if playable:
            item['url'] = f"/watch?v={item['id']}&list={list_id}&index={position}"
    return _render(
        list_id if list_id in library.LISTS else 'playlists', found['title'],
        list=found, videos=items, pager=create_pager_props(page, total, page_url),
        play_url=items[0]['url'] if playable and items and page == 1 else '',
        is_own=list_id not in library.LISTS,
        can_clear=list_id == library.HISTORY and found['count'] > 0,
    )


def history_page():
    return list_page(library.HISTORY)


@_page
def subscriptions_page(user):
    channels = library.my_subscriptions()
    if get_layout() == '2012' and request.args.get('view') == 'channels':
        return _render('channels', 'Your channels', channels=channels, count=len(channels))
    return _render(
        'subscriptions', 'Subscriptions',
        videos=library.subscription_videos(), channels=channels,
    )


@_page
def playlists_page(user):
    built_in = [
        {'id': list_id, 'title': title, 'count': library.get_list(user, list_id, 1, 1)['count']}
        for list_id, title in library.LISTS.items() if list_id != library.HISTORY
    ]
    own = [
        {'id': playlist['_id'], 'title': playlist['title'], 'count': playlist['count']}
        for playlist in library_store.playlists(user['_id'])
    ]
    return _render('playlists', 'Playlists', playlists=built_in + own, count=len(own))


@_page
def uploads_page(user):
    """The videos that the user's channel has on YouTube. Only 2012 has a page for them."""

    channel = accounts.channel_of(user)
    if get_layout() != '2012':
        return redirect(f"/channel/{channel['id']}/videos" if channel else '/my_playlists')
    page = parse_int(request.args.get('page'), 1, minimum=1)
    videos, count, total = [], 0, 1
    if channel:
        found = get_channel_videos_page(channel['id'], page_number=page, ttl_minutes=library.FEED_TTL_MINUTES)
        videos = [item for item in found['entries'] if item.get('type') == 'video']
        record = channel_store.get(channel['id'])
        count = parse_count(record.video_count if record else None) or None
        total = math.ceil(count / CHANNEL_VIDEOS_PAGE_SIZE) if count else page + bool(found['continuation_token'])
    return _render(
        'uploads', 'Uploads', videos=videos, has_channel=bool(channel), count=count,
        pager=create_pager_props(page, max(total, 1), lambda number: f'/my_videos?page={number}' if number > 1 else '/my_videos'),
    )


@_page
def edit_library(user):
    """The forms on these pages. They work without JavaScript."""

    accounts.check_csrf()
    form = request.form
    list_id = form.get('list', '')
    back = local_url(form.get('back')) or '/my_playlists'
    ids, note = ','.join(form.getlist('video_id')), ''
    try:
        match form.get('action'):
            case 'remove':
                library.remove_videos(user, list_id, library.video_ids(ids))
            case 'add':
                library.add_videos(user, form.get('to', ''), library.video_ids(ids))
                note = 'added'
            case 'clear_history':
                history_store.clear(history_store.user_viewer(user['_id']))
            case 'create':
                back = '/playlist?list=' + library.create_playlist(user, form.get('title', ''))['_id']
            case 'rename':
                library_store.rename_playlist(user['_id'], list_id, library.clean_title(form.get('title', '')))
            case 'delete':
                library_store.delete_playlist(user['_id'], list_id)
                back = '/my_playlists'
            case 'unsubscribe':
                library_store.unsubscribe(user['_id'], form.get('channel_id', ''))
            case _:
                abort(400)
    except library.LibraryError as error:
        abort(400, str(error))
    return redirect(_with_note(back, note), code=303)
