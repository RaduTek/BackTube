"""Offline extractor: parse saved Wayback captures of the YouTube front page.

Reads ``saved/<year>/<timestamp>.html`` (as written by ``page_downloader.py``)
and writes ``videos.json``, ``spotlights.json`` and ``featured.json``. Parsing
is shared with the server's hourly front page (``helpers/frontpage/parse.py``).

Usage: ``python utils/feed_extractor.py [year]`` (outputs go to the current directory).
"""

import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from helpers.frontpage.parse import parse_frontpage  # noqa: E402


DATE_FMT = '%Y%m%d%H%M%S'

SAVED_DIR = Path(__file__).resolve().parent / 'saved'


def _jsonable(value):
    if isinstance(value, datetime):
        return value.isoformat()
    raise TypeError(f'Not JSON serializable: {type(value).__name__}')


def run_extractor(year: int = 2012):
    all_feed_videos: dict[str, dict] = {}
    spotlights = {}
    featured = {}
    total_feed_videos = 0

    for file in sorted((SAVED_DIR / str(year)).glob('*.html')):
        date = datetime.strptime(file.stem, DATE_FMT)
        date_iso = date.date().isoformat()
        print(f'\nReading file {file} - {date}')

        result = parse_frontpage(year, file.read_text(encoding='utf-8', errors='replace'), date)
        videos = result['feed_videos']
        print(f'Parsed {len(videos)} videos!')

        if result['spotlight']:
            spotlights[date_iso] = result['spotlight']
        if result['featured']:
            featured[date_iso] = result['featured']

        total_feed_videos += len(videos)
        for video in videos:
            video['featured_date'] = date_iso
            all_feed_videos.setdefault(video['id'], {}).update(video)

    for name, data in (
        ('videos.json', all_feed_videos),
        ('spotlights.json', spotlights),
        ('featured.json', featured),
    ):
        with open(name, 'w') as f:
            json.dump(data, f, indent=4, default=_jsonable)

    total_saved = len(all_feed_videos)
    print(f'\nSaved {total_saved} feed videos ({total_feed_videos - total_saved} duplicates)')
    print(f'Saved {len(spotlights)} spotlights and {len(featured)} featured video lists')


if __name__ == '__main__':
    run_extractor(int(sys.argv[1]) if len(sys.argv) > 1 else 2012)
