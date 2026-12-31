"""The browse pages of 2012 (pages/browse.py). No network, no database."""

import re
from datetime import datetime, timedelta, timezone

import pytest

from app import app
from helpers import categoryfeeds
from helpers.homepage import CATEGORY_DISPLAY_NAMES
from pages import browse

NOW = datetime(2026, 6, 15, 12, 30, tzinfo=timezone.utc)
ALL_PAGES = ['/videos', *(f'/{name}' for name in browse.CATEGORY_PAGES)]


def _video(video_id, category='Comedy', views=1000):
    return {
        'type': 'video', 'id': video_id, 'title': f'Title {video_id}', 'url': f'/watch?v={video_id}',
        'thumbnail_url': '', 'length_text': '3:20', 'view_count': views, 'channel_name': 'Someone',
        'channel_id': 'UCsomeone', 'channel_url': '/user/someone', 'description': 'About it',
        'category_name': category,
    }


def _get(url, layout='2012'):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(url)


def _html(url):
    response = _get(url)
    assert response.status_code == 200
    return response.get_data(as_text=True)


def _shown(html):
    return re.findall(r'data-video-ids="([^"]+)"', html)


def _headings(html):
    return [re.sub(r'\s*&raquo;', '', heading).replace('&amp;', '&') for heading in re.findall(r'<h2>(.*?)</h2>', html)]


def _full_pool():
    return [
        _video(f'{slug}{n}', name, 1000 + n)
        for slug, name in CATEGORY_DISPLAY_NAMES.items() if slug != 'travel'
        for n in range(12)
    ]


def test_pages_cover_every_category():
    slugs = [*browse.SIDEBAR_CATEGORIES.values(), *browse.STAGE_CATEGORIES.values()]
    assert sorted(slugs) == sorted(CATEGORY_DISPLAY_NAMES)


def test_videos_page_has_a_row_per_category(frontpage_pool, year_videos):
    frontpage_pool.return_value = _full_pool()
    year_videos.return_value = [_video(f'trip{n}', 'Travel & Events') for n in range(6)]
    html = _html('/videos?feature=mh')

    names = [CATEGORY_DISPLAY_NAMES[slug] for slug in browse.SIDEBAR_CATEGORIES.values()]
    assert _headings(html) == ['Most Popular', *names]
    shown = _shown(html)
    assert len(shown) == len(set(shown)) == 8 + 4 * len(names)
    assert sum(video_id.startswith('trip') for video_id in shown) == 4
    assert '<a class="selected" href="/videos">All Categories</a>' in html
    # It must not start the categories' searches.
    assert year_videos.call_args_list
    assert not any(call.kwargs.get('fetch', True) for call in year_videos.call_args_list)


def test_browse_videos_change_every_hour(frontpage_pool):
    frontpage_pool.return_value = _full_pool()

    def videos(now):
        return categoryfeeds.get_browse_videos(2012, ['comedy', 'film'], 8, 4, now)

    assert videos(NOW) == videos(NOW)
    assert videos(NOW) != videos(NOW + timedelta(hours=1))


@pytest.mark.parametrize('name, slug', browse.SIDEBAR_CATEGORIES.items())
def test_sidebar_category_page(name, slug, year_videos):
    title = CATEGORY_DISPLAY_NAMES[slug]
    year_videos.return_value = [_video(f'v{n}', title) for n in range(50)]
    html = _html(f'/{name}')

    assert year_videos.call_args.args == (2012, slug)
    assert _headings(html) == [title]
    assert len(_shown(html)) == 40
    assert html.count('class="browse-item-row') == 10
    assert re.findall(r'<a class="selected" href="([^"]+)">', html) == [f'/{name}']


@pytest.mark.parametrize('name', browse.STAGE_CATEGORIES)
def test_stage_page(name, frontpage_pool, year_videos):
    title = CATEGORY_DISPLAY_NAMES[browse.STAGE_CATEGORIES[name]]
    frontpage_pool.return_value = [_video(f'week{n}', title) for n in range(12)]
    year_videos.return_value = [_video(f'year{n}', title, 5000 + n) for n in range(24)]
    html = _html(f'/{name}')

    shown = _shown(html)
    assert len(shown) == len(set(shown)) == 36
    assert all(video_id.startswith('year') for video_id in shown[:6])
    assert _headings(html) == ['Popular Videos', 'More Videos', 'Trending Videos']
    # The carousel, and both sections' rows of four.
    assert re.findall(r'data-slider-slides="(\d+)"', html) == ['2', '3', '3']
    assert re.findall(r'data-slider-num="(\d+)"', html) == ['0', '1']
    assert re.findall(r'<li class="selected"><span class="yt-nav-item">(\w+)<', html) == [name.title()]
    assert 'navigation-menu' not in html


@pytest.mark.parametrize('count, carousel, main, trending', [
    (0, 0, 0, 0), (2, 2, 0, 0), (6, 6, 0, 0), (9, 6, 3, 0), (12, 6, 4, 2), (30, 6, 18, 6),
])
def test_stage_with_few_videos(count, carousel, main, trending):
    context = browse._stage_context([_video(f'v{n}') for n in range(count)])
    assert sum(map(len, context['carousel'])) == carousel
    assert sum(len(slide) for section in context['sections'] for slide in section['slides']) == main
    assert len(context['trending']) == trending


@pytest.mark.parametrize('url', ALL_PAGES)
def test_pages_without_searches(url):
    """conftest leaves every search empty: the built-in list is used, where it has any."""

    _html(url)


def test_videos_page_falls_back_to_the_built_in_list():
    assert len(_shown(_html('/videos'))) > 8


@pytest.mark.parametrize('layout', ['2009', '2010', '2011', '2013'])
@pytest.mark.parametrize('url', ['/videos', '/comedy', '/music'])
def test_other_layouts_go_home(url, layout):
    response = _get(url, layout)
    assert response.status_code == 302
    assert response.location == '/'


def test_unknown_page():
    assert _get('/autos').status_code == 404
