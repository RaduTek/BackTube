"""The Movies page of 2012 and its search for trailers. No network, no database."""

import re
from datetime import datetime, timezone
from unittest import mock

import pytest

from app import app
from helpers import frontpage, movies
from helpers.movies import genre_trailers as real_genre_trailers  # conftest replaces them in the module
from helpers.movies import new_trailers as real_new_trailers
from helpers.frontpage import search, trailers
from helpers.store import frontpage as frontpage_store

NOW = datetime(2026, 1, 15, 12, 30, tzinfo=timezone.utc)


def _film(name, genre='Comedy', views=1000):
    return {
        'type': 'video', 'id': name, 'title': f'{name} Trailer', 'film_name': name, 'url': f'/watch?v={name}',
        'thumbnail_url': '', 'length_text': '2:20', 'view_count': views, 'channel_name': 'Studio',
        'channel_id': 'UCstudio', 'channel_url': '/user/studio', 'description': 'A film', 'category_name': genre,
    }


def _get(url='/movies', layout='2012'):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    return client.get(url)


@pytest.mark.parametrize('title, name', [
    ('SKYFALL - Official Trailer', 'SKYFALL'),
    ('Despicable Me 2 | Trailer (HD) | Illumination', 'Despicable Me 2'),
    ('The Dark Knight Rises - Official Trailer #3 [HD]', 'The Dark Knight Rises'),
    ("Marvel's Avengers Assemble (2012) - Official trailer | HD", "Marvel's Avengers Assemble"),
    ('Scary Movie 5 Official TRAILER #1 (2013)', 'Scary Movie 5'),
    ('People Like Us Official Trailer - Elizabeth Banks', 'People Like Us'),
    ('HOTEL TRANSYLVANIA (3D) - Official Trailer', 'HOTEL TRANSYLVANIA (3D)'),
    ('ZERO DARK THIRTY - Official US Trailer', 'ZERO DARK THIRTY'),
    ('"Brave" Trailer', 'Brave'),
    ('Trailer: Something', 'Trailer: Something'),
])
def test_film_name(title, name):
    assert trailers.film_name(title) == name


def test_find_keeps_one_trailer_per_film():
    def entry(video_id, title, **more):
        return {**_film(video_id), 'title': title, 'viewcount_text': '5 views', **more}

    results = {
        'Action & Adventure': [
            entry('a', 'Skyfall - Official Trailer'),
            entry('b', 'SKYFALL Teaser Trailer'),
            entry('c', 'Far Cry 3 Trailer'),
            entry('d', 'Vector Official Trailer', description='An arcade-style game'),
            entry('e', 'Meet Joe Black Official Trailer (1998)'),
            entry('f', 'Skyfall behind the scenes'),
            entry('g', 'Long Trailer', length_text='9:00'),
            entry('h', 'Sinister Official Trailer - Horror Movie HD'),
        ],
        'Drama': [entry('i', 'Skyfall Trailer'), entry('j', 'Looper Trailer (2012)')],
    }
    with mock.patch.object(search, 'search_all', return_value=results) as search_all:
        found = trailers.find_genre_trailers(2012)
    assert search_all.call_args.args == (trailers.GENRES, datetime(2012, 1, 1), datetime(2013, 1, 1))
    assert [(video['id'], video['category_name']) for video in found] == [
        ('a', 'Action & Adventure'), ('h', 'Horror'), ('j', 'Drama'),
    ]


@pytest.mark.parametrize('found, saved', [([_film('a')], 'save_ok'), ([], 'save_error'), (OSError('403'), 'save_error')])
def test_trailers_are_stored(found, saved):
    def ensure(sid, year, target, fetch, _timeout):
        fetch(sid, year, target, 1)

    find = {'side_effect': found} if isinstance(found, Exception) else {'return_value': found}
    with mock.patch.object(frontpage, 'ensure_snapshot', side_effect=ensure) as snapshot, \
         mock.patch.object(trailers, 'find_genre_trailers', **find), \
         mock.patch.object(trailers, 'find_new_trailers', **find) as find_new, \
         mock.patch.object(frontpage_store, 'save_ok') as save_ok, \
         mock.patch.object(frontpage_store, 'save_error') as save_error:
        assert real_genre_trailers(2012) == []
        assert real_new_trailers(datetime(2012, 1, 15, 12)) == []
    assert [call.args[0] for call in snapshot.call_args_list] == ['2012:movies', '2011-12:movies']
    find_new.assert_called_once_with(datetime(2011, 12, 1), datetime(2012, 1, 1))
    assert (save_ok.call_count, save_error.call_count) == ((2, 0) if saved == 'save_ok' else (0, 2))


def test_sections_do_not_repeat_films(film_trailers):
    by_genre, new = film_trailers
    by_genre.return_value = [_film(f'{genre[:3]}{n}', genre, 1000 + n) for genre in trailers.GENRES for n in range(10)]
    new.return_value = [_film(f'New{n}', trailers.NEW_RELEASES) for n in range(20)] + [_film('Com9')]
    page = movies.get_movies(2012, NOW)

    assert len(page['picks']) == movies.PICKS
    assert [section['title'] for section in page['sections']] == [trailers.NEW_RELEASES, *trailers.GENRES]
    names = [video['film_name'] for video in page['picks']]
    names += [video['film_name'] for section in page['sections'] for video in section['videos']]
    assert len(names) == len(set(names))
    assert page['top'][0]['view_count'] == 1009
    assert page == movies.get_movies(2012, NOW)


def test_movies_page(film_trailers):
    by_genre, new = film_trailers
    by_genre.return_value = [_film(f'{genre[:3]}{n}', genre, 1000 + n) for genre in trailers.GENRES for n in range(10)]
    new.return_value = [_film('Few')]
    response = _get('/movies?feature=mh')
    html = response.get_data(as_text=True)
    assert response.status_code == 200
    # The carousel of 3 + 5 + 5 films, and two or three rows of each genre.
    slides = re.findall(r'data-slider-slides="(\d+)"', html)
    assert slides[0] == '3' and set(slides[1:]) <= {'2', '3'} and len(slides) == 1 + len(trailers.GENRES)
    # One film is too few for a row.
    assert 'New Releases' not in html
    assert html.count('class="browse-item movie-item-superspotlight') == 1
    assert html.count('class="browse-item movie-item-large') == 12
    assert html.count('class="trending-rank"') == movies.TOP
    assert '<li class="selected"><span class="yt-nav-item">Movies</span></li>' in html


def test_movies_page_without_trailers():
    response = _get()
    assert response.status_code == 200
    assert 'No movies are available right now' in response.get_data(as_text=True)


@pytest.mark.parametrize('layout', ['2009', '2010', '2011', '2013'])
def test_other_layouts_go_home(layout):
    response = _get(layout=layout)
    assert (response.status_code, response.location) == (302, '/')


def test_every_page_links_to_movies():
    assert 'href="/movies?feature=mh"' in _get('/comedy').get_data(as_text=True)
