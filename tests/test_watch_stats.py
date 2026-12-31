"""The statistics on the watch pages. No network, no database."""

import re
from unittest import mock

import pytest

from app import app
from helpers.store import views as views_store
from pages import watch

VIDEO_ID = 'aaaaaaaaaaa'
URL = f'/insight_ajax?action_get_statistics_and_data=1&v={VIDEO_ID}'


def _data(**ratings):
    video = {'video_id': VIDEO_ID, 'published_date': 'Dec 16, 2009', 'view_count': '1,234,567'}
    return {'video_id': VIDEO_ID, 'video': video, 'rydratings': ratings}


def _get(url=URL, views=42, data=None):
    data = data or _data(likes=5000, dislikes=30, deleted=False)
    with mock.patch.object(watch, 'get_watch_data', return_value=data), \
         mock.patch.object(views_store, 'video_views', return_value=views):
        return app.test_client().get(url)


@pytest.mark.parametrize('doc, expected', [({'views': 7}, 7), ({'_id': VIDEO_ID}, 0), (None, 0)])
def test_video_views(doc, expected):
    media = mock.Mock()
    media.find_one.return_value = doc
    with mock.patch.object(views_store, 'get_collection', return_value=media):
        assert views_store.video_views(VIDEO_ID) == expected


def test_video_views_unknown_when_database_fails():
    with mock.patch.object(views_store, 'get_collection', side_effect=RuntimeError('mongo down')):
        assert views_store.video_views(VIDEO_ID) is None


def test_statistics():
    response = _get(views=1042)
    assert response.status_code == 200
    assert response.mimetype == 'text/xml'
    assert re.findall(r'([\w ]+): <strong>(.*?)</strong>', response.text) == [
        ('Added', 'Dec 16, 2009'),
        ('Views', '1,234,567'),
        ('Likes', '5,000'),
        ('Dislikes', '30'),
        ('BackTube views', '1,042'),
    ]


def test_statistics_leave_out_what_is_unknown():
    text = _get(views=None, data=_data(likes=0, deleted=True)).text
    assert 'Views: ' in text
    assert 'ikes' not in text and 'BackTube' not in text
    assert 'BackTube views: <strong>0</strong>' in _get(views=0).text


@pytest.mark.parametrize('url', ['/insight_ajax', f'/insight_ajax?v={VIDEO_ID}', URL.split('&')[0]])
def test_bad_requests(url):
    assert _get(url).status_code == 400


@pytest.mark.parametrize('layout, control', [
    ('2009', "include '_watch_stats.html.j2'"),
    ('2010', 'data-expander-action="backtubeToggleStats"'),
    ('2011', 'data-button-action="yt.www.watch.actions.stats"'),
    ('2012', 'data-button-action="yt.www.watch.actions.stats"'),
    ('2013', "action_button('stats'"),
])
def test_every_layout_has_the_control(layout, control):
    source, _, _ = app.jinja_env.loader.get_source(app.jinja_env, f'{layout}/watch.html.j2')
    assert control in source
