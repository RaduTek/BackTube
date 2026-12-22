"""The 2009 and 2010 layouts: front page parser and page rendering. No network, no database."""

from datetime import datetime
from types import SimpleNamespace

import pytest
from flask import render_template

from app import app
from helpers.frontpage.parse import parse_frontpage

VIDEO_ID = 'aaaaaaaaaaa'


def _get(path, layout):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(path)


def _render(layout, template, **values):
    with app.test_request_context('/watch', headers={'Cookie': f'backtube_preferred_version={layout}'}):
        return render_template(f'{layout}/{template}', **values)


@pytest.mark.parametrize('layout', ['2009', '2010'])
def test_every_page_has_a_template(layout):
    names = {t.split('/', 1)[1] for t in app.jinja_env.list_templates() if t.startswith(f'{layout}/')}
    for template in names:
        app.jinja_env.get_template(f'{layout}/{template}')
    assert {'home.html.j2', 'results.html.j2', 'watch.html.j2', 'all_comments.html.j2', 'playlist.html.j2',
            '404.html.j2', 'watch_ajax.html.j2', 'related_ajax.html.j2', 'html5_player_template.html.j2',
            'channel/featured.html.j2', 'channel/feed.html.j2'} <= names


@pytest.mark.parametrize('layout', ['2009', '2010'])
def test_not_found_page_uses_layout(layout):
    response = _get('/no-such-page', layout)
    assert response.status_code == 404
    assert f'/site_assets/{layout}/'.encode() in response.data
    assert b'cannot be found' in response.data
    assert b'searchbox.yt.install(' in response.data


@pytest.mark.parametrize('path', [
    '2009/www-core-vfl138942.css', '2009/www-channel_new-vfl138669.css', '2009/www-the-rest-vfl137783.css',
    '2009/master-vfl136487.png',
    '2010/www-core-vfl1pO9Zu.css', '2010/www-channel_new-vfl186013.css', '2010/www-the-rest-vfl185697.css',
    '2010/master-vfl183692.png', '2010/playlist-bar.css',
])
def test_assets_are_served(path):
    assert _get(f'/site_assets/{path}', '2009').status_code == 200


@pytest.mark.parametrize('year', [2009, 2010])
def test_parse_feed_module(year):
    html = f'''
<div id="homepage-main-content"><div class="feedmodule-anchor">
  <div class="fm2-title"><span class="fm2-titleText">Featured Videos</span></div>
  <div class="feedmodule-body grid-view"><div class="video-entry">
    <a class="video-thumb-120" href="/watch?v={VIDEO_ID}"><img title="Song" src="x.jpg">
      <span class="video-time"><span>3:45</span></span></a>
    <div class="video-main-content">
      <div class="video-short-title"><a href="/watch?v={VIDEO_ID}" title="Song">Song</a></div>
      <div class="video-facets"><span class="video-view-count">1,234 views</span>
        <span class="video-username"><a href="/user/singer">singer</a></span></div>
    </div></div></div>
</div></div>'''
    [video] = parse_frontpage(year, html, datetime(year, 12, 16, 12))['feed_videos']
    assert (video['id'], video['title'], video['section']) == (VIDEO_ID, 'Song', 'Featured Videos')
    assert (video['view_count'], video['channel_name']) == (1234, 'singer')


@pytest.mark.parametrize(('rating', 'step'), [(0, '0.0'), (4.2, '4.0'), (4.3, '4.5'), (5, '5.0')])
def test_2009_ratings_are_half_stars(rating, step):
    macros = app.jinja_env.get_template('2009/_macros.html.j2').module
    assert f'ratingL-{step}"' in macros.stars(rating, 'L')


def test_2009_playlist_panel_marks_the_playing_video():
    videos = [SimpleNamespace(video_id=f'video{i}', title=f'<{i}>', url='', thumbnail_url='', length_text='1:00',
                              channel_name='someone', index=i) for i in (1, 2, 3)]
    html = _render('2009', '_playlist_panel.html.j2', playlist_hud={
        'entries': videos, 'playing_index': 1, 'list_length': 3, 'title': 'My list', 'playlist_id': 'PL1'})
    assert html.count('class="watch-playlist-row') >= 3
    assert html.count('id="watch-playlist-playing"') == 1
    playing = html.split('id="watch-playlist-playing"')[1]
    assert playing.index('&lt;2&gt;') < playing.index('&lt;3&gt;') and '&lt;1&gt;' not in playing
    assert '/watch?v=video2&list=PL1&index=2' in html.replace('&amp;', '&')
