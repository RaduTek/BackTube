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
    assert page.index('Newer') < page.index('Older')
    assert 'Unsubscribe' in ann.get('/my_subscriptions?view=channels').text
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
    for text in ('first', 'second'):
        ajax(ann, '/comment_servlet', video_id=VIDEO, comment=text)
    ids = [comment['_id'] for comment in library_store.comments(VIDEO)]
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
        if layout == '2012':
            text = {'/my_history': 'No videos were found', '/my_subscriptions': 'Your channels',
                    '/my_playlists': 'New playlist', '/playlist?list=LL': 'No videos were found'}.get(url, text)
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


# --- the 2012 home page ---------------------------------------------------------------

def home_2012(client):
    client.set_cookie('backtube_preferred_version', '2012')
    return client.get('/').text


def test_2012_panel_ends_with_sign_out(ann):
    page = home_2012(ann)
    panel = page[page.index('id="masthead-expanded"'):page.index('id="alerts"')]
    assert page.count('/logout?token=') == 1 and 'href="/my_videos"' in panel
    account = panel[panel.index('masthead-expanded-google-menu'):panel.index('id="masthead-expanded-menu"')]
    assert '/logout?token=' in account.split('<li')[-1]
    assert 'id="masthead-expanded"' not in home_2012(app.test_client())


def test_2012_panel_lists(ann):
    url = '/playlist_bar_ajax?action_get_playlists_masthead=1'
    ajax(ann, '/addto_ajax?action_add_to_favorites=1', video_ids=VIDEO)
    html = ann.get(url).json['html']
    assert '1 video<' in html and f'/vi/{VIDEO}/' in html and html.count('No videos') == 2
    assert app.test_client().get(url).status_code == 400


def test_2012_guide_of_a_user(ann):
    for number in range(12):
        library_store.subscribe('ann', {'id': f'UC{number:022}', 'name': f'Channel {number:02}'})
    page = home_2012(ann)
    assert 'Sign in to add channels' not in page and 'Browse channels' in page
    for url in (f"/channel/{MINE['id']}", f"/channel/{MINE['id']}/videos", '/playlist?list=LL', '/my_history'):
        assert f'guide-item-action" href="{url}"' in page
    names = re.findall(r'Channel \d\d', page)
    assert names == sorted(names) and len(names) == 12
    assert page.count('guide-item-container hideable') == 2 and 'show all 12' in page
    assert page.index('Channel 00') < page.index('From YouTube')


def test_2012_guide_without_a_channel_or_a_user():
    page = home_2012(client_of('bob'))
    assert 'My account' in page and 'My channel' not in page
    page = home_2012(app.test_client())
    assert 'guide-builder-promo' in page and 'id="personal-feeds"' not in page and 'data-feed-name="subscriptions"' not in page


def test_2012_guide_order(ann, monkeypatch):
    monkeypatch.setattr('pages.home.get_recommendations', lambda *args: [{'url': '/watch?v=x', 'title': 'For you'}])
    page = home_2012(ann)
    feeds = re.findall(r'data-feed-name="(recommended|subscriptions|youtube)" data-feed-type', page)
    assert feeds[:3] == ['recommended', 'subscriptions', 'youtube']
    assert 'id="feed-system-recommended"' in page


def test_2012_guide_feeds(ann, monkeypatch):
    ann.set_cookie('backtube_preferred_version', '2012')
    url = f'/guide_ajax?action_load_user_feed=1&user_id={CHANNEL}'
    assert ann.get(url).status_code == 404
    library_store.subscribe('ann', {'id': CHANNEL, 'name': 'Them'})
    video = {'type': 'video', 'id': VIDEO, 'url': f'/watch?v={VIDEO}', 'title': 'Newest', 'published_at': datetime(2026, 1, 1)}
    monkeypatch.setattr(library, 'get_channel_videos_page', lambda *args, **kwargs: {'entries': [video]})
    feed = ann.get(url).json['feed_html']
    assert 'Newest' in feed and f'href="/channel/{CHANNEL}"' in feed
    assert 'Newest' in ann.get('/guide_ajax?action_load_system_feed=1&feed_name=subscriptions').json['feed_html']
    assert app.test_client().get(url).status_code == 404


# --- the other signed-in pages of 2012 ------------------------------------------------

def test_2012_video_manager_edits_several_videos(ann):
    ann.set_cookie('backtube_preferred_version', '2012')
    for video in (VIDEO, OTHER):
        ajax(ann, '/addto_ajax?action_add_to_favorites=1', video_ids=video)
    back = '/playlist?list=FL'
    page = ann.get(back).text
    assert page.count('name="video_id"') == 2 and 'creator-bar' in page
    response = form(ann, action='add', list='FL', to='WL', video_id=[VIDEO, OTHER], back=back)
    assert response.headers['Location'] == '/playlist?list=FL&note=added'
    assert 'The videos were added' in ann.get(response.headers['Location']).text
    assert ann.get('/playlist?list=WL').text.count('name="video_id"') == 2
    response = form(ann, action='remove', list='FL', video_id=[VIDEO, OTHER], back=back + '&note=added')
    assert response.headers['Location'] == back and 'No videos were found' in ann.get(back).text
    assert form(ann, action='add', list='FL', to='WL', back=back).status_code == 400


def test_2012_uploads(ann, monkeypatch):
    ann.set_cookie('backtube_preferred_version', '2012')
    video = {'type': 'video', 'id': VIDEO, 'url': '/watch?v=' + VIDEO, 'title': 'My upload'}
    monkeypatch.setattr('pages.library.get_channel_videos_page', lambda channel_id, **kwargs: {
        'entries': [video] if channel_id == MINE['id'] else [], 'continuation_token': ''})
    page = ann.get('/my_videos').text
    assert 'My upload' in page and 'id="vm-remove"' not in page
    bob = client_of('bob')
    bob.set_cookie('backtube_preferred_version', '2012')
    assert 'once it is linked' in bob.get('/my_videos').text
    ann.set_cookie('backtube_preferred_version', '2010')
    assert ann.get('/my_videos').headers['Location'] == f"/channel/{MINE['id']}/videos"


@pytest.mark.parametrize('old, new', [
    ('/view_all_playlists', '/my_playlists'), ('/my_watch_later_videos', '/playlist?list=WL'),
    ('/my_favorites', '/playlist?list=FL'), ('/my_liked_videos', '/playlist?list=LL'),
])
def test_old_addresses(old, new):
    assert app.test_client().get(old).headers['Location'] == new


def account_form(client, **data):
    return client.post('/account', data={'csrf_token': token(client, 'form'), **data})


def test_2012_account_settings(ann):
    assert ann.get('/account').status_code == 200  # 2012 without a choice too
    ann.set_cookie('backtube_preferred_version', '2011')
    assert ann.get('/account').headers['Location'] == '/backtube/account'
    ann.set_cookie('backtube_preferred_version', '2012')
    assert 'Approved.' in ann.get('/account').text and MINE['id'] in ann.get('/account_advanced').text
    assert app.test_client().get('/account').headers['Location'] == '/login?next=/account'
    changed = {'form': 'password', 'password': 'new password', 'repeat': 'new password'}
    assert account_form(ann, current='wrong', **changed).status_code == 400
    assert account_form(ann, current='password', **changed).headers['Location'] == '/account?note=password'
    assert ann.post('/account', data={'form': 'sign_out'}).status_code == 400
    assert ann.get('/account').status_code == 200
    account_form(ann, form='sign_out')
    assert ann.get('/account').status_code == 302


def test_2012_add_channels(ann, monkeypatch):
    other = 'UC' + 'd' * 22
    videos = [{'id': VIDEO, 'title': 'A', 'channel_id': CHANNEL, 'channel_name': 'Them'},
              {'id': OTHER, 'title': 'B', 'channel_id': other, 'channel_name': 'Others'},
              {'id': OTHER, 'title': 'C', 'channel_id': other, 'channel_name': 'Others'},
              {'id': OTHER, 'title': 'D', 'channel_name': 'No ID'}]
    monkeypatch.setattr('helpers.suggestions.get_category_videos', lambda *args: videos)
    monkeypatch.setattr('helpers.suggestions.channel_store.get_many', lambda ids: {})
    ann.set_cookie('backtube_preferred_version', '2012')
    page = ann.get('/channels?c=music').text
    assert page.count('class="channels-card"') == 2 and "not subscribed to any" in page
    feed = '/guide_ajax?action_load_system_feed=1&feed_name=subscriptions'
    assert "don't have any subscriptions yet" in ann.get(feed).json['feed_html']
    library_store.subscribe('ann', {'id': CHANNEL, 'name': 'Them'})
    page = ann.get('/channels').text
    assert page.count('class="channels-card"') == 1 and 'subscribed to 1 channel<' in page
    assert "don't have any subscriptions yet" not in ann.get(feed).json['feed_html']
    assert ann.get('/channels?c=nonsense').status_code == 404
    ann.set_cookie('backtube_preferred_version', '2011')
    assert ann.get('/channels').status_code == 404


@pytest.mark.parametrize('layout, has_picture', [('2011', False), ('2012', True), ('2013', False)])
def test_comment_field_with_a_picture(ann, layout, has_picture):
    page = watch_page(ann, layout)
    assert 'name="comment"' in page and 'comments-remaining' in page
    assert ('comments-post-profile' in page and 'comments-textarea-tip' in page) == has_picture


def test_backtube_header(ann):
    page = app.test_client().get('/backtube/about').text
    assert 'href="/login"' in page and 'bt-account-menu"' not in page
    page = ann.get('/backtube/about').text
    menu = re.search(r'<ul id="bt-account-menu".*?</ul>', page, re.S)[0]
    assert 'href="/login"' not in page and 'My Channel' in page and 'bt-account-picture' in page
    assert '/my_history' in menu and '/logout?token=' in menu.split('<li')[-1]


def test_signing_out_on_the_dashboard():
    boss = client_of('boss', is_admin=True)
    url = '/logout?token=' + token(boss, 'logout')
    assert boss.get(url, headers={'Referer': 'http://localhost/backtube/admin/users'}).headers['Location'] == '/backtube'
