"""Finds film trailers for the Movies page of 2012: the most viewed ones of each genre that
were uploaded in a year, and those of a single month."""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any

from ..parsers import parse_duration_seconds
from . import search

MAX_SECONDS = 6 * 60

# Search terms by genre, in the order of the page. A film found for several genres stays in
# the first one, so the vague "drama" and "family" come last, unless its title names another.
GENRES = {
    'Action & Adventure': 'action movie official trailer',
    'Animation & Cartoons': 'animated movie official trailer',
    'Comedy': 'comedy movie official trailer',
    'Horror': 'horror movie official trailer',
    'Romance': 'romantic movie official trailer',
    'Documentary & Biography': 'documentary film trailer',
    'Drama': 'drama movie official trailer',
    'Family': 'family movie official trailer',
}
GENRE_WORDS = {
    'animated': 'Animation & Cartoons',
    'comedy': 'Comedy',
    'horror': 'Horror',
    'romantic': 'Romance',
    'documentary': 'Documentary & Biography',
}
NEW_RELEASES = 'New Releases'
NEW_RELEASES_TERM = 'movie official trailer'

_TRAILER = re.compile(r'\b(trailer|teaser)\b', re.IGNORECASE)
_NOT_A_FILM = re.compile(
    r'\b(games?|gameplay|xbox|ps3|playstation|wii|dlc|minecraft|call of duty|black ops|counter-strike'
    r'|assassin\W?s creed|parody|spoof|reaction|review|honest|fan ?made|fake|recut|sweded|season|episode'
    r'|series|trailers|music|cinematic|warcraft|far cry)\b',
    re.IGNORECASE,
)
_GAME = re.compile(r'\b(gameplay|(video|arcade|mobile)\W?(\w+ )?games?|xbox|playstation|ios|android)\b', re.IGNORECASE)
_YEAR = re.compile(r'\((19\d\d|20\d\d)\)')
# "Skyfall - Official Trailer #2 (HD)" is the trailer of "Skyfall".
_SEPARATORS = r'\s\-–—|:,.()\[\]'
_NAME = re.compile(
    rf'^(?P<name>.*?)[\s\-–—|:,.(\[]*(?<!\w)'
    rf'(?:(?:official (?:us|uk)|official|theatrical|international|domestic|restricted|final|first|new|full|exclusive|extended'
    rf'|movie|film|documentary|hd|red ?band|19\d\d|20\d\d)\b[{_SEPARATORS}]*)*'
    r'(?:trailer|teaser)\b',
    re.IGNORECASE,
)


def film_name(title: str) -> str:
    """The film's name from the title of its trailer, or the whole title without one."""

    match = _NAME.match(title)
    name = match['name'].strip() if match else ''
    if len(name) > 2 and name[0] in '"“\'' and name[-1] in '"”\'':
        name = name[1:-1]
    return name if len(name) > 1 else title


def _is_trailer(entry: dict[str, Any], genre: str, year: int) -> bool:
    title = entry.get('title') or ''
    return bool(
        search.fits(entry, genre)
        and parse_duration_seconds(entry.get('length_text')) <= MAX_SECONDS
        and _TRAILER.search(title)
        and not _NOT_A_FILM.search(title)
        and not _GAME.search(entry.get('description') or '')
        # Trailers of old films were uploaded all the time.
        and all(int(film_year) >= year - 1 for film_year in _YEAR.findall(title))
    )


def _genre(title: str, found_in: str) -> str:
    if found_in == NEW_RELEASES:
        return found_in
    words = set(re.findall(r'\w+', title.casefold()))
    return next((genre for word, genre in GENRE_WORDS.items() if word in words), found_in)


def _find(terms: dict[str, str], start: datetime, end: datetime) -> list[dict[str, Any]]:
    """One trailer per film, with its genre in ``category_name``."""

    films: dict[str, dict[str, Any]] = {}
    for genre, entries in search.search_all(terms, start, end, purpose='film trailers').items():
        for entry in entries:
            if _is_trailer(entry, genre, start.year):
                name = film_name(entry['title'])
                video = search.video_of(entry, _genre(entry['title'], genre))
                films.setdefault(name.casefold(), {**video, 'film_name': name})
    return list(films.values())


def find_genre_trailers(year: int) -> list[dict[str, Any]]:
    return _find(GENRES, datetime(year, 1, 1), datetime(year + 1, 1, 1))


def find_new_trailers(start: datetime, end: datetime) -> list[dict[str, Any]]:
    return _find({NEW_RELEASES: NEW_RELEASES_TERM}, start, end)
