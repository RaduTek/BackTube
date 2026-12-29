"""The 2011 layout: front page parser and page rendering. No network, no database."""

import re
from datetime import datetime
from unittest import mock

import pytest

from app import app
from helpers.flags import LAYOUTS
from helpers.frontpage.parse import parse_frontpage
from pages import home

CAPTURE = datetime(2011, 7, 16, 12)

CELL = '''
<div class="video-entry"><a href="/watch?v={id}"><span class="video-time">3:45</span></a>
<div class="video-short-title"><a href="/watch?v={id}&feature=topvideos" title="{title}">{title}</a></div>
<div class="video-facets"><span class="video-username">by <a href="/user/{user}">{user}</a></span></div></div>'''
ITEM = '''
<li class="video-list-item"><a href="/watch?v={id}" class="video-list-item-link"><span class="video-time">1:03</span>
<span class="title" title="{title}">{title}</span><span class="stat">by {user}</span>
<span class="stat view-count">{views}</span></a></li>'''
FRONTPAGE = f'''
<div id="homepage-main-content">
  <div class="fm2-title"><h2>Music</h2></div>
  {CELL.format(id='aaaaaaaaaaa', title='Song', user='singer')}
  <div class="fm2-title"><h2>Most Viewed</h2></div>
  <ul class="video-list">{ITEM.format(id='bbbbbbbbbbb', title='Hit', user='star', views='1,264,094 views')}</ul>
</div>
<div id="homepage-side-content"><div class="homepage-side-block">
  <div class="module-title">Trends</div>
  <ul class="video-list">
    {ITEM.format(id='ccccccccccc', title='Trending', user='someone', views='329,267 views')}
    {ITEM.format(id='ddddddddddd', title='Rental', user='movies', views='$0.99')}
  </ul>
</div></div>'''


def _get(path):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', '2011')
    return client.get(path)


def test_parse_modules():
    data = parse_frontpage(2011, FRONTPAGE, CAPTURE)

    song, hit = data['feed_videos']
    assert (song['id'], song['section'], song['channel_name']) == ('aaaaaaaaaaa', 'Music', 'singer')
    assert (hit['id'], hit['section'], hit['channel_name']) == ('bbbbbbbbbbb', 'Most Viewed', 'star')
    assert hit['view_count'] == 1264094


def test_parse_sidebar_does_not_read_prices_as_views():
    trending, rental = parse_frontpage(2011, FRONTPAGE, CAPTURE)['featured']
    assert trending['section'] == 'Trends'
    assert trending['view_count'] == 329267
    assert not rental.get('view_count')


def test_module_rows_pair_small_modules():
    videos = [{}, {}, {}, {}]
    modules = [
        {'title': 'Music', 'videos': videos},
        {'title': 'Most Viewed', 'videos': videos[:3]},
        {'title': 'Comedy', 'videos': videos[:2]},
        {'title': 'Education', 'videos': videos[:2]},
    ]
    rows = home._module_rows(modules)
    assert [[m['title'] for m in row] for row in rows] == [['Music'], ['Most Viewed', 'Comedy'], ['Education']]


def test_not_found_page_uses_layout():
    response = _get('/no-such-page')
    assert response.status_code == 404
    assert b'/site_assets/2011/' in response.data
    assert b'cannot be found' in response.data
    assert b'id="masthead-search"' not in response.data
    assert response.data.count(b'name="search_query"') == 1
    assert b'id="footer"' in response.data
    assert b'searchbox.yt.install(' in response.data


@pytest.mark.parametrize('name', ['www-core-vflIaHHWf.css', 'www-channel_new-vflDzFUto.css'])
def test_stylesheets_are_served(name):
    assert _get(f'/site_assets/2011/{name}').status_code == 200


@pytest.mark.parametrize('layout', ['2009', '2010', '2011', '2012'])
def test_layouts_load_the_patched_core_script(layout):
    url = '/site_assets/2012/js_src/www-core-vflWYkZkj.js'
    source, _, _ = app.jinja_env.loader.get_source(app.jinja_env, f'{layout}/_root.html.j2')
    assert f'src="{url}"' in source
    # See docs/core-script-patches.md
    assert b'backtube$legacyFlashApi' in _get(url).data


def test_core_script_has_no_reserved_word_properties():
    # IE8 can't parse "params.delete" and then runs none of the script.
    words = ('abstract boolean break byte case catch char class const continue debugger default delete do double '
             'else enum export extends false final finally float for function goto if implements import in '
             'instanceof int interface long native new null package private protected public return short static '
             'super switch synchronized this throw throws transient true try typeof var void volatile while with')
    source = _get('/site_assets/2012/js_src/www-core-vflWYkZkj.js').get_data(as_text=True)
    code = re.sub(r'//.*', '', source)
    assert re.findall(rf'[\w$)\]]\s*\.\s*(?:{words.replace(" ", "|")})\b.*', code) == []
    assert re.findall(rf'[{{,]\s*(?:{words.replace(" ", "|")})\s*:.*', code) == []


def test_search_snippets_keep_only_highlights():
    snippet = app.jinja_env.get_template('2011/_macros.html.j2').module.snippet
    assert snippet('a <strong>b</strong> <script>') == 'a <strong>b</strong> &lt;script&gt;'


def test_every_page_has_a_2011_template():
    names = {t.split('/', 1)[1] for t in app.jinja_env.list_templates() if t.startswith('2011/')}
    for template in names:
        app.jinja_env.get_template(f'2011/{template}')
    assert {'home.html.j2', 'results.html.j2', 'watch.html.j2', 'all_comments.html.j2', 'playlist.html.j2',
            '404.html.j2', 'watch_ajax.html.j2', 'related_ajax.html.j2'} <= names


def test_settings_save_layout():
    client = app.test_client()
    assert b'value="2012" checked' in client.get('/backtube').data

    response = client.post('/backtube', data={'layout': '2011'})
    assert response.status_code == 303
    assert response.headers['Location'] == '/'
    assert client.get_cookie('backtube_preferred_version').value == '2011'
    assert b'value="2011" checked' in client.get('/backtube').data
    assert b'/site_assets/2011/' in client.get('/no-such-page').data


def test_settings_reject_unknown_layout():
    response = app.test_client().post('/backtube', data={'layout': '1999'})
    assert response.status_code == 400
    assert 'backtube_preferred_version' not in response.headers.get('Set-Cookie', '')


@pytest.mark.parametrize('layout', LAYOUTS)
def test_version_link_saves_layout(layout):
    client = app.test_client()
    response = client.get(f'/?version={layout}')
    assert response.status_code == 303
    assert response.headers['Location'] == '/'
    cookie = client.get_cookie('backtube_preferred_version')
    assert cookie.value == layout
    assert cookie.max_age == 365 * 24 * 60 * 60


@pytest.mark.parametrize('version', ['1999', ''])
def test_version_link_rejects_unknown_layout(version):
    response = app.test_client().get(f'/?version={version}')
    assert response.status_code == 400
    assert 'backtube_preferred_version' not in response.headers.get('Set-Cookie', '')


def test_settings_show_a_screenshot_of_every_layout():
    client = app.test_client()
    body = client.get('/backtube').get_data(as_text=True)
    for value in LAYOUTS:
        url = f'/static/site_assets/backtube/versions/{value}.jpg'
        assert f'src="{url}"' in body
        assert client.get(url).status_code == 200
