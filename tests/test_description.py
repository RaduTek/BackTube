"""Video descriptions: the full text, with links. No network, no database."""

from unittest import mock

import pytest

from app import app
from helpers import links
from helpers.formats import format_description
from helpers.innertube.watch import parse_watch_page_video
from helpers.store import feed_resolve, video as video_store
from pages import watch

VIDEO_ID = 'aaaaaaaaaaa'


def _external(url, href=None):
    return f'<a href="{href or url}" target="_blank" rel="nofollow noopener">{url}</a>'


@pytest.mark.parametrize('text, expected', [
    (None, ''),
    ('a <b>\nc', 'a &lt;b&gt;<br>c'),
    ('See http://example.com/a.', f'See {_external("http://example.com/a")}.'),
    ('(https://example.com/a_(b))', f'({_external("https://example.com/a_(b)")})'),
    ('https://example.com/?a=1&b=2', _external('https://example.com/?a=1&amp;b=2')),
    ('www.example.com\nnext', f'{_external("www.example.com", "http://www.example.com")}<br>next'),
    ('@https://youtu.be/aaaaaaaaaaa', '@<a href="/watch?v=aaaaaaaaaaa">https://youtu.be/aaaaaaaaaaa</a>'),
    ('http://a"onclick="x', f'{_external("http://a")}&#34;onclick=&#34;x'),
    ('http://[broken', _external('http://[broken')),
    ('javascript:alert(1)', 'javascript:alert(1)'),
])
def test_format_description(text, expected):
    assert format_description(text) == expected


@pytest.mark.parametrize('url, expected', [
    ('https://www.youtube.com/watch?v=aaaaaaaaaaa&feature=x&t=90s', '/watch?v=aaaaaaaaaaa&t=90s'),
    ('https://m.youtube.com/shorts/aaaaaaaaaaa', '/watch?v=aaaaaaaaaaa'),
    ('https://youtube.com/playlist?list=PLx', '/playlist?list=PLx'),
    ('https://www.youtube.com/@someone?sub_confirmation=1', '/user/someone'),
    ('https://www.youtube.com/c/someone', '/user/someone'),
    ('https://www.youtube.com/channel/UCx/', '/channel/UCx'),
    ('https://www.youtube.com/', ''),
    ('https://www.youtube.com/someone', ''),
    ('https://youtube.com.example.com/watch?v=aaaaaaaaaaa', ''),
])
def test_local_url(url, expected):
    assert links.local_url(url) == expected


def _response(content):
    return {'contents': {'twoColumnWatchNextResults': {'results': {'results': {'contents': [
        {'videoSecondaryInfoRenderer': {'attributedDescription': {'content': content}}},
    ]}}}}}


def test_uses_the_text_with_full_urls():
    player = {'videoDetails': {'shortDescription': 'http://www.facebook.com/someone'}}
    assert parse_watch_page_video(VIDEO_ID, _response('  / someone  '), player)['description'] \
        == 'http://www.facebook.com/someone'
    assert parse_watch_page_video(VIDEO_ID, _response('text'), {})['description'] == 'text'


def test_snippets_do_not_replace_the_description():
    partial = video_store.from_feed_item({'id': VIDEO_ID, 'description': 'short ...'})
    assert 'description' not in partial
    rec = video_store.VideoRecord(video_id=VIDEO_ID, description='the full text', **{
        key: value for key, value in partial.items() if value})
    assert video_store.to_watch_video(rec)['description'] == 'the full text'
    assert feed_resolve._video_feeditem({'id': VIDEO_ID}, rec, None)['description'] == 'short ...'


@pytest.mark.parametrize('layout', ['2009', '2010', '2011', '2012', '2013'])
def test_watch_page(layout):
    rec = video_store.VideoRecord(video_id=VIDEO_ID, title='T', description='<i>\nhttp://example.com/full/path')
    data = {'video_id': VIDEO_ID, 'video': video_store.to_watch_video(rec),
            'rydratings': {'likes': 0, 'dislikes': 0, 'rating': 0, 'deleted': False}}
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    with mock.patch.multiple(
        watch, prepare_page_playback=mock.DEFAULT,
        get_watch_data=mock.Mock(return_value=data),
        get_watch_related=mock.Mock(return_value={'related': [], 'related_token': ''}),
        get_watch_comments=mock.Mock(return_value={'comments': [], 'comments_token': ''}),
        get_player_data=mock.Mock(return_value={
            'config_vars': {}, 'player_config': {'args': {}, 'assets': {'css': '', 'js': ''}}}),
    ), mock.patch.object(watch.views_store, 'video_views', return_value=0):
        text = client.get(f'/watch?v={VIDEO_ID}').text
    assert f'&lt;i&gt;<br>{_external("http://example.com/full/path")}' in text
