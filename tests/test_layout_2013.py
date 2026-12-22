"""The 2013 layout: front page parser and page rendering. No network, no database."""

import re
from datetime import datetime
from unittest import mock

import pytest

from app import app
from helpers.frontpage.parse import parse_frontpage
from pages import channel, home, watch

CAPTURE = datetime(2013, 5, 1)

CARD = '''
<div class="context-data-item" data-context-item-type="video" data-context-item-id="{id}"
 data-context-item-title="{title}" data-context-item-user="someone" data-context-item-views="1,234 views"
 data-context-item-time="3:45"><a class="yt-user-name" href="/user/someone?feature=x">someone</a>
 <span class="{time_class}">{time}</span></div>'''
CREATED = 'content-item-time-created'
FRONTPAGE_MAY = f'''
<div class="lohp-newspaper-shelf"><h2 class="branded-page-module-title"><a>Top</a></h2>
 {CARD.format(id='aaaaaaaaaaa', title='Lead', time='2 days ago', time_class=CREATED)}</div>
<div class="lohp-shelf-cell-container lohp-category-shelf">
 <h2 class="branded-page-module-title"><a href="/music">Music</a> <a href="/watch">Play</a></h2>
 {CARD.format(id='bbbbbbbbbbb', title='Song', time='1 week ago', time_class=CREATED)}</div>
<div class="lohp-vertical-shelf"><h2 class="branded-page-module-title"><a href="/news">News</a></h2>
 {CARD.format(id='ccccccccccc', title='Headline', time='', time_class=CREATED)}</div>'''
FRONTPAGE_DECEMBER = f'''
<div class="feed-page"><ul><li><div class="compact-shelf">
 <h2 class="branded-page-module-title"><a href="/channel/HC"><span class="shelf-title">Música</span></a></h2>
 {CARD.format(id='ddddddddddd', title='Canción', time='Hace 3 días.', time_class='yt-lockup-deemphasized-text')}
</div></li></ul></div>'''


def _get(path, layout='2013'):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(path)


def _video(number, **fields):
    video_id = f'video{number:06d}'
    return {'type': 'video', 'id': video_id, 'title': f'Video {number}', 'url': f'/watch?v={video_id}', **fields}


def test_parse_shelves():
    lead, song, headline = parse_frontpage(2013, FRONTPAGE_MAY, CAPTURE)['feed_videos']
    assert (lead['module_view'], 'section' in lead) == ('lead', False)
    assert (song['module_view'], song['section'], song['view_count']) == ('shelf', 'Music', 1234)
    assert (headline['module_view'], headline['section']) == ('side', 'News')
    assert lead['published_text'] == '2 days ago'
    assert lead['channel_url'] == '/user/someone'


def test_parse_late_2013_shelves():
    video, = parse_frontpage(2013, FRONTPAGE_DECEMBER, CAPTURE)['feed_videos']
    assert (video['id'], video['section'], video['module_view']) == ('ddddddddddd', 'Música', 'shelf')
    assert video['published_text'] == '3 days ago'


def test_shelf_rows_hold_three_videos():
    modules = [{'title': str(size), 'videos': [{}] * size} for size in (2, 1, 3, 1, 1, 2)]
    assert [[m['title'] for m in row] for row in home._shelf_rows(modules)] == [['2', '1'], ['3'], ['1', '1'], ['2']]


def test_feed_uses_every_place_once():
    videos = [_video(n, section='Music') for n in range(12)]
    context = home._feed_context_2013(videos, 'Most Popular')
    shown = context['lead'] + [
        video
        for module in [m for row in context['shelf_rows'] for m in row] + context['side_modules']
        for video in module['videos']
    ]
    assert [video['id'] for video in shown] == [video['id'] for video in videos[:11]]


def test_home_page():
    videos = parse_frontpage(2013, FRONTPAGE_MAY, CAPTURE)['feed_videos']
    with mock.patch.object(home, '_current_frontpage', return_value={'videos': videos}):
        page = _get('/').get_data(as_text=True)
    assert all(title in page for title in ('Lead', 'Song', 'Headline', 'Music', 'News'))
    assert re.search(r'guide-item-selected"[^>]*data-channel-id="youtube"', page)


def test_home_page_without_a_capture():
    with mock.patch.object(home, '_current_frontpage', return_value={'videos': [_video(n) for n in range(6)]}):
        response = _get('/')
    assert response.status_code == 200
    assert b'Video 3' in response.data


def test_guide_links_to_feeds():
    with app.test_request_context('/'):
        feeds = home.guide_feeds()
    assert feeds[0]['url'] == '/'
    response = _get(feeds[1]['url'])
    assert response.status_code == 200
    assert re.search(rf'guide-item-selected"[^>]*data-channel-id="{feeds[1]["feed_id"]}"', response.get_data(as_text=True))
    assert _get('/feed/no-such-feed').status_code == 404


def test_feed_pages_are_for_2013_only():
    response = _get('/feed/music', layout='2012')
    assert (response.status_code, response.headers['Location']) == (302, '/')


def test_not_found_page_uses_layout():
    response = _get('/no-such-page')
    assert response.status_code == 404
    assert b'id="error-page"' in response.data
    assert response.data.count(b'name="search_query"') == 1


def test_every_page_has_a_2013_template():
    templates = app.jinja_env.list_templates()
    names = {
        year: {t.split('/', 1)[1] for t in templates if t.startswith(f'{year}/')}
        for year in ('2011', '2013')
    }
    for template in names['2013']:
        app.jinja_env.get_template(f'2013/{template}')
    pages = {name for name in names['2011'] if not name.split('/')[-1].startswith('_')}
    assert pages <= names['2013']


@pytest.mark.parametrize('name', ['www-core-vflvRYyqy', 'www-watch-extra-vflmh6M8X'])
def test_scripts_are_patched_and_parse_in_ie8(name):
    # See docs/core-script-patches.md and the same test in test_layout_2011.py
    words = ('abstract|boolean|break|byte|case|catch|char|class|const|continue|debugger|default|delete|do|double|'
             'else|enum|export|extends|false|final|finally|float|for|function|goto|if|implements|import|in|'
             'instanceof|int|interface|long|native|new|null|package|private|protected|public|return|short|static|'
             'super|switch|synchronized|this|throw|throws|transient|true|try|typeof|var|void|volatile|while|with')
    source = _get(f'/site_assets/2013/js_src/{name}.js').get_data(as_text=True)
    assert 'backtube$legacyFlashApi' in source
    code = re.sub(r'//.*', '', source)
    assert re.findall(rf'[\w$)\]]\s*\.\s*(?:{words})\b.*', code) == []
    assert re.findall(rf'[{{,]\s*(?:{words})\s*:.*', code) == []
    assert _get(f'/site_assets/2013/js_raw/{name}.js').status_code == 200


def test_pages_load_the_2013_scripts():
    root, _, _ = app.jinja_env.loader.get_source(app.jinja_env, '2013/_root.html.j2')
    page, _, _ = app.jinja_env.loader.get_source(app.jinja_env, '2013/watch.html.j2')
    assert 'src="/site_assets/2013/js_src/www-core-vflvRYyqy.js"' in root
    assert "'/site_assets/2013/js_src/www-watch-extra-vflmh6M8X.js'" in page
    assert '/site_assets/2012/' not in root + page


def _comments(*ids):
    return {'comments': [
        {'id': i, 'text': '<b>Hi</b>\nthere', 'author_name': 'A', 'author_channel_id': 'UCx',
         'author_channel_url': '/channel/UCx', 'author_avatar_url': '', 'published_text': '1 day ago', 'like_count': '3'}
        for i in ids]}


def test_more_comments_continue_after_the_last_page():
    with mock.patch.object(watch, 'get_watch_comments', return_value=_comments('Ugx')) as get_comments:
        response = _get('/watch_ajax?action_get_comments=1&v=abc&p=1&last_comment_id=2.Ugw')
    get_comments.assert_called_once_with('abc', 3)
    assert response.content_type.startswith('text/xml')
    page = response.get_data(as_text=True)
    assert 'data-id="3.Ugx"' in page
    assert '&lt;b&gt;Hi&lt;/b&gt;<br>there' in page


@pytest.mark.parametrize('last_id', ['', 'Ugw'])
def test_more_comments_need_a_page(last_id):
    with mock.patch.object(watch, 'get_watch_comments') as get_comments:
        response = _get(f'/watch_ajax?action_get_comments=1&v=abc&last_comment_id={last_id}')
    get_comments.assert_not_called()
    assert response.status_code == 200
    assert b'comment-text' not in response.data


def test_about_page_is_for_2013_only():
    data = {'channel_id': 'UCx', 'feeds': [], 'channel': {
        'channel_id': 'UCx', 'channel_name': 'Someone', 'channel_handle': '@someone', 'description': 'About <me>',
        'subscriber_count': '5 subscribers', 'view_count': '1,000 views', 'join_date': 'Joined May 1, 2013'}}
    with mock.patch.object(channel, 'get_channel_data', return_value=data):
        page = _get('/channel/UCx/about')
        other = _get('/channel/UCx/about', layout='2012')
    assert page.status_code == 200
    assert b'About &lt;me&gt;' in page.data
    assert b'May 1, 2013' in page.data
    assert other.status_code == 302


def test_channel_page_shows_playlists():
    video = {'type': 'video', 'id': 'aaaaaaaaaaa', 'title': 'Clip', 'url': '/watch?v=aaaaaaaaaaa'}
    playlist = {'type': 'playlist', 'id': 'PLb', 'title': 'Second list', 'url': '/playlist?list=PLb',
                'thumbnail_url': '//i.ytimg.com/b.jpg', 'video_count': '7 videos'}
    data = {'channel_id': 'UCx', 'channel': {
        'channel_id': 'UCx', 'channel_name': 'Someone', 'channel_handle': '@someone', 'subscriber_count': '5 subscribers'},
        'feeds': [
            {'feed_id': 'PLa', 'feed_type': 'playlist', 'title': 'First list', 'items': [video]},
            {'feed_id': 'created-playlists', 'feed_type': 'playlists', 'title': 'Created playlists', 'items': [playlist]}]}
    with mock.patch.object(channel, 'get_channel_data', return_value=data):
        page = _get('/channel/UCx').get_data(as_text=True)
    assert 'href="/playlist?list=PLa">First list</a>' in page
    assert '/videos?view=pl">Created playlists</a>' in page
    assert 'title="Clip"' in page
    assert 'href="/playlist?list=PLb" title="Second list"' in page
    assert '<span class="count-label">7</span>' in page
