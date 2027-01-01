"""What signed-in users keep: ratings, subscriptions, playlists, history and comments."""

import re
import sys
import time
from contextlib import contextmanager
from datetime import datetime
from unittest import mock

import pytest
from flask import g
from test_admin import client_of

from app import app
from helpers import accounts, library, recommendations, viewcount
from helpers.innertube.playlist import get_playlist_hud_data
from helpers.store import channel as channel_store
from helpers.store import history as history_store
from helpers.store import library as library_store
from helpers.store import users as users_store
from helpers.store import video as video_store
from pages import watch

LAYOUTS = ['2009', '2010', '2011', '2012', '2013']
VIDEO, OTHER = 'jNQXAC9IVRw', 'dQw4w9WgXcQ'
CHANNEL = 'UC' + 'c' * 22
MINE = {'id': 'UC' + 'm' * 22, 'name': 'My Channel', 'handle': 'mine', 'thumbnail_url': 'https://yt3.ggpht.com/me'}


@pytest.fixture(autouse=True)
def stores(database, monkeypatch):
    """The history in memory too, and two videos and a channel in the caches."""

    monkeypatch.setattr(history_store, 'get_collection', lambda name: database[name])
    videos = {v: video_store.VideoRecord(video_id=v, title=f'Title {v}', channel_name='Them', channel_id=CHANNEL)
              for v in (VIDEO, OTHER)}
    monkeypatch.setattr(video_store, 'get', videos.get)
    monkeypatch.setattr(video_store, 'get_many', lambda ids: {v: videos[v] for v in ids if v in videos})
    monkeypatch.setattr(channel_store, 'get', lambda channel_id: channel_store.ChannelRecord(
        channel_id=channel_id, channel_name='Them') if channel_id == CHANNEL else None)
    monkeypatch.setattr(library, 'find_channel', lambda text: None)
    monkeypatch.setattr(library, 'get_channel_videos_page', lambda *args, **kwargs: {'entries': []})
    return videos


@pytest.fixture
def ann():
    return client_of('ann', channel=MINE, channel_status='approved')


def token(client, purpose='ajax'):
    with app.test_request_context(headers={'Cookie': f"backtube_session={client.get_cookie('backtube_session').value}"}):
        return accounts.csrf_token(purpose)


def ajax(client, url, **data):
    return client.post(url, data={'session_token': token(client), **data})


def form(client, **data):
    return client.post('/my_library', data={'csrf_token': token(client, 'form'), **data})


def ok(response):
    return response.status_code == 200 and '<return_code>0<' in response.text


@contextmanager
def as_user(name):
    """Run code as in a request of this user's."""

    with app.test_request_context():
        g.user = users_store.get(name)
        yield


# --- requests of the page scripts -----------------------------------------------------

CHANGES = [
    (f'/watch_actions_ajax?action_like_video=1&video_id={VIDEO}', {}),
    ('/addto_ajax?action_add_to_favorites=1', {'video_ids': VIDEO}),
    ('/addto_ajax?action_add_to_watch_later_list=1', {'video_ids': VIDEO}),
    ('/addto_ajax?action_add_to_new_playlist=1', {'video_ids': VIDEO, 'new_playlist_name': 'x'}),
    ('/playlist_ajax', {'video_id': VIDEO, 'new_playlist_name': 'x'}),
    ('/subscription_ajax?action_create_subscription_to_user=1', {'u': CHANNEL}),
    ('/comment_servlet', {'video_id': VIDEO, 'comment': 'hello'}),
]


@pytest.mark.parametrize('url, data', CHANGES)
def test_changes_need_a_user_and_a_token(database, ann, url, data):
    def saved():
        names = ['user_ratings', 'user_subscriptions', 'user_playlists', 'user_playlist_videos', 'local_comments']
        return sum(database[name].count_documents({}) for name in names)

    for client, given in ((app.test_client(), 'x'), (ann, ''), (ann, 'x'), (ann, token(ann, 'form'))):
        response = client.post(url, data={**data, 'session_token': given})
        assert '<return_code>1<' in response.text or response.status_code == 400
    assert saved() == 0
    response = ajax(ann, url, **data)
    assert response.status_code == 200 and '<return_code>1<' not in response.text
    assert saved() > 0


def test_ratings(ann):
    url = f'/watch_actions_ajax?video_id={VIDEO}&action_%s_video=1'
    for action, saved in (('like', 'like'), ('dislike', 'dislike'), ('indifferent', '')):
        assert ok(ajax(ann, url % action))
        assert library_store.rating('ann', VIDEO) == saved
    assert not ok(ajax(ann, '/watch_actions_ajax?action_like_video=1&video_id=../etc'))


def test_playlists(ann):
    response = ajax(ann, '/playlist_ajax', video_id=VIDEO, new_playlist_name='  <b>My\nlist ')
    assert '&lt;b&gt;My list' in response.json['html'] and '<b>My' not in response.json['html']
    playlist, = library_store.playlists('ann')
    assert (playlist['title'], playlist['count']) == ('<b>My list', 1)

    for _ in range(2):  # twice changes nothing
        assert ok(ajax(ann, '/addto_ajax?action_add_to_playlist=1', playlist_id=playlist['_id'], video_ids=OTHER))
    assert [v['video_id'] for v in library_store.playlist_videos(playlist['_id'], 0, 10)] == [VIDEO, OTHER]

    page = ann.get(f"/playlist?list={playlist['_id']}").text
    assert f'Title {VIDEO}' in page and '&lt;b&gt;My list' in page
    assert ok(ajax(ann, '/addto_ajax?action_delete_from_playlist=1', playlist_id=playlist['_id'], video_ids=VIDEO))
    form(ann, action='rename', list=playlist['_id'], title='New name')
    assert library_store.playlists('ann')[0]['title'] == 'New name'
    assert form(ann, action='delete', list=playlist['_id']).headers['Location'] == '/my_playlists'
    assert library_store.playlists('ann') == [] and library_store.count_videos(playlist['_id']) == 0


def test_other_users_playlists_do_not_exist(ann):
    ajax(ann, '/addto_ajax?action_add_to_new_playlist=1', video_ids=VIDEO, new_playlist_name='private')
    list_id = library_store.playlists('ann')[0]['_id']
    bob = client_of('bob')
    assert bob.get(f'/playlist?list={list_id}').status_code == 404
    assert not ok(ajax(bob, '/addto_ajax?action_add_to_playlist=1', playlist_id=list_id, video_ids=OTHER))
    assert not ok(ajax(bob, '/addto_ajax?action_delete_from_playlist=1', playlist_id=list_id, video_ids=VIDEO))
    form(bob, action='rename', list=list_id, title='mine')
    form(bob, action='delete', list=list_id)
    assert library_store.playlists('ann')[0]['title'] == 'private' and library_store.count_videos(list_id) == 1
    with as_user('bob'), pytest.raises(ValueError):
        get_playlist_hud_data(list_id, VIDEO)


def test_a_playlist_can_be_played(ann):
    for video in (VIDEO, OTHER):
        ajax(ann, '/addto_ajax?action_add_to_watch_later_list=1', video_ids=video)
    with as_user('ann'):
        hud = get_playlist_hud_data('WL', OTHER)
    assert (hud['title'], hud['current_position'], hud['list_length']) == ('Watch Later', 2, 2)
    assert hud['video_ids'] == [VIDEO, OTHER] and hud['owner_name'] == 'My Channel'


def test_lists_remember_videos_the_cache_forgot(ann, stores):
    ajax(ann, '/addto_ajax?action_add_to_favorites=1', video_ids=VIDEO)
    stores.clear()
    page = ann.get('/playlist?list=FL').text
    assert f'Title {VIDEO}' in page and 'Them' in page


def test_subscriptions(ann, monkeypatch):
    assert ajax(ann, '/subscription_ajax?action_create_subscription_to_user=1', u='UCnobody').status_code == 400
    # 2013 names the channel in the address
    response = ajax(ann, f'/subscription_ajax?action_create_subscription_to_channel=1&c={CHANNEL}')
    assert response.json == {'response': {'id': CHANNEL}}
    monkeypatch.setattr(library, 'get_channel_videos_page', lambda *args, **kwargs: {'entries': [
        {'type': 'video', 'id': VIDEO, 'title': 'Older', 'url': '/a', 'published_text': '2 days ago'},
        {'type': 'video', 'id': OTHER, 'title': 'Newer', 'url': '/b', 'published_text': '1 hour ago'},
    ]})
    page = ann.get('/my_subscriptions').text
    assert page.index('Newer') < page.index('Older') and 'Unsubscribe' in page
    ajax(ann, '/subscription_ajax?action_remove_subscriptions=1', s=CHANNEL)
    assert library_store.subscriptions('ann') == []


def test_a_channel_that_fails_does_not_break_the_feed(ann, monkeypatch):
    ajax(ann, '/subscription_ajax?action_create_subscription_to_user=1', u=CHANNEL)
    monkeypatch.setattr(library, 'get_channel_videos_page', mock.Mock(side_effect=RuntimeError))
    assert 'No new videos could be loaded' in ann.get('/my_subscriptions').text


# --- history --------------------------------------------------------------------------

def test_history_belongs_to_the_account(ann, database):
    ann.set_cookie('backtube_visitor', 'v' * 32)
    with as_user('ann'):
        recommendations.record_view(VIDEO)
        time.sleep(0.01)
        recommendations.record_view(OTHER)
    docs = list(database['visitor_history'].find())
    assert {doc['visitor'] for doc in docs} == {'user:ann'}
    assert all('expires_at' not in doc for doc in docs)

    page = ann.get('/my_history').text
    assert page.index(f'Title {OTHER}') < page.index(f'Title {VIDEO}')
    assert form(ann, action='remove', list='HL', video_id=VIDEO, back='/my_history').headers['Location'] == '/my_history'
    assert history_store.watched('user:ann') == [OTHER]
    assert f'Title {OTHER}' not in client_of('bob').get('/my_history').text
    form(ann, action='clear_history')
    assert history_store.watched('user:ann') == []


@pytest.mark.parametrize('byte_range, recorded', [('bytes=0-', ['user:ann']), ('bytes=5000-', [])])
def test_history_does_not_depend_on_the_view_counter(ann, database, byte_range, recorded):
    live = lambda _: app.response_class(b'x')
    with mock.patch.object(viewcount, 'count_view', return_value=False), \
         mock.patch.object(sys.modules['app'].player, 'live_media_response', side_effect=live):
        for client in (ann, app.test_client()):
            client.get(f'/media/{VIDEO}/video_medium.mp4', headers={'Range': byte_range})
    assert [doc['visitor'] for doc in database['visitor_history'].find()] == recorded


def test_history_without_an_account_still_expires(database):
    history_store.record('v' * 32, VIDEO)
    doc, = database['visitor_history'].find()
    assert doc['expires_at'] > datetime(2020, 1, 1) and 'video' not in doc


def test_history_can_be_turned_off(database):
    client_of('ann')
    with as_user('ann'), mock.patch.object(recommendations, 'get_flag_bool', return_value=False):
        recommendations.record_view(VIDEO)
    assert database['visitor_history'].count_documents({}) == 0


# --- comments -------------------------------------------------------------------------

def test_comments_need_an_approved_channel():
    for name, fields in (('none', {}), ('pending', {'channel': MINE, 'channel_status': 'pending'})):
        assert not ok(ajax(client_of(name, **fields), '/comment_servlet', video_id=VIDEO, comment='hi'))
    assert library_store.comments(VIDEO) == []


@pytest.mark.parametrize('text', ['', '  \n ', 'x' * 501])
def test_bad_comments(ann, text):
    assert not ok(ajax(ann, '/comment_servlet', video_id=VIDEO, comment=text))


def test_comments_are_limited(ann, monkeypatch):
    monkeypatch.setattr(library, 'MAX_COMMENTS_PER_WINDOW', 1)
    assert ok(ajax(ann, '/comment_servlet', video_id=VIDEO, comment='one'))
    assert 'BLOCKED' in ajax(ann, '/comment_servlet', video_id=VIDEO, comment='two').text


def test_who_deletes_comments(ann):
    ids = []
    for text in ('first', 'second'):
        ajax(ann, '/comment_servlet', video_id=VIDEO, comment=text)
        ids.append(library_store.comments(VIDEO)[0]['_id'])
    url = '/comment_servlet?remove_comment=1'
    assert not ok(ajax(client_of('bob'), url, comment_id=ids[0]))
    assert len(library_store.comments(VIDEO)) == 2
    assert ok(ajax(ann, url, comment_id=ids[0]))
    assert ok(ajax(client_of('boss', is_admin=True), url, comment_id=f'1.{ids[1]}'))  # as 2013 sends it
    assert library_store.comments(VIDEO) == []


def test_local_comments_are_on_the_first_page_only(ann):
    ajax(ann, '/comment_servlet', video_id=VIDEO, comment='hi')
    theirs = {'comments': [{'id': 'yt'}], 'comments_token': ''}
    with app.test_request_context():
        first = library.with_local_comments(VIDEO, theirs)['comments']
        assert [bool(comment.get('is_local')) for comment in first] == [True, False]
        assert library.with_local_comments(VIDEO, theirs, 2) is theirs
    assert len(theirs['comments']) == 1  # the cached list stays YouTube's


# --- pages ----------------------------------------------------------------------------

@pytest.mark.parametrize('url', ['/my_history', '/my_subscriptions', '/my_playlists', '/playlist?list=WL'])
def test_pages_need_a_login(url):
    response = app.test_client().get(url)
    assert response.status_code == 302 and response.headers['Location'].startswith('/login?next=/')
    assert response.headers['Location'].endswith(url.replace('?', '%3F').replace('=', '%3D'))


@pytest.mark.parametrize('layout', LAYOUTS)
def test_pages_in_every_layout(ann, layout):
    ann.set_cookie('backtube_preferred_version', layout)
    ajax(ann, '/addto_ajax?action_add_to_watch_later_list=1', video_ids=VIDEO)
    ajax(ann, '/subscription_ajax?action_create_subscription_to_user=1', u=CHANNEL)
    for url, text in {
        '/my_history': 'Videos you watch', '/my_subscriptions': 'Unsubscribe', '/my_playlists': 'Create playlist',
        '/playlist?list=WL': f'Title {VIDEO}', '/playlist?list=LL': 'no videos',
    }.items():
        response = ann.get(url)
        assert response.status_code == 200 and text in response.text
        assert response.headers['Cache-Control'] == 'no-store'
    assert 'bt-account-picture' in response.text


def test_forms_need_a_token(ann):
    ajax(ann, '/addto_ajax?action_add_to_favorites=1', video_ids=VIDEO)
    response = ann.post('/my_library', data={'action': 'remove', 'list': 'FL', 'video_id': VIDEO})
    assert response.status_code == 400
    assert form(ann, action='create', title='x', back='https://evil.example/').headers['Location'].startswith('/playlist?')
    assert form(ann, action='remove', list='FL', video_id=VIDEO, back='https://evil.example/').headers['Location'] == '/my_playlists'


def watch_page(client, layout):
    record = video_store.VideoRecord(video_id=VIDEO, title='T', channel_id=CHANNEL, channel_name='Them')
    data = {'video_id': VIDEO, 'video': video_store.to_watch_video(record),
            'rydratings': {'likes': 5, 'dislikes': 1, 'rating': 4, 'deleted': False}}
    client.set_cookie('backtube_preferred_version', layout)
    with mock.patch.multiple(
        watch, prepare_page_playback=mock.DEFAULT,
        get_watch_data=mock.Mock(return_value=data),
        get_watch_related=mock.Mock(return_value={'related': [], 'related_token': ''}),
        get_watch_comments=mock.Mock(return_value={'comments': [], 'comments_token': ''}),
        get_player_data=mock.Mock(return_value={
            'config_vars': {}, 'player_config': {'args': {}, 'assets': {'css': '', 'js': ''}}}),
    ), mock.patch.object(watch.views_store, 'video_views', return_value=0):
        return client.get(f'/watch?v={VIDEO}').text


@pytest.mark.parametrize('layout', LAYOUTS)
def test_watch_page(ann, layout):
    ajax(ann, '/comment_servlet', video_id=VIDEO, comment='<i>hello')
    visitor = watch_page(app.test_client(), layout)
    assert '&lt;i&gt;hello' in visitor and 'bt-comment-mark' in visitor and 'My Channel' in visitor
    assert 'bt-comment-delete' not in visitor and 'comment_servlet' not in visitor
    assert "'LOGGED_IN': false" in visitor and 'href="#">Sign In' not in visitor

    page = watch_page(ann, layout)
    assert 'action="/comment_servlet"' in page and 'bt-comment-delete' in page and token(ann) in page
    assert "'LOGGED_IN': true" in page
    ajax(ann, f'/watch_actions_ajax?action_like_video=1&video_id={VIDEO}')
    ajax(ann, '/subscription_ajax?action_create_subscription_to_user=1', u=CHANNEL)
    changed = watch_page(ann, layout)
    subscribed = 'data-subscribed="1"' if layout < '2012' else f'data-subscription-id="{CHANNEL}"'
    assert subscribed in changed and subscribed not in page
    liked = {'2009': 'bt-chosen', '2013': 'yt-uix-button-toggled yt-uix-button yt-uix-button-text yt-uix-tooltip" type'}
    assert re.search(liked.get(layout, r'yt-uix-button-group liked'), changed)
