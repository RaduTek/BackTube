"""Find and download archived YouTube front pages from the Wayback Machine."""

from __future__ import annotations

from datetime import datetime, timedelta

import requests

from logger import logger

CDX_URL = 'https://web.archive.org/cdx/search/cdx'
RAW_URL = 'https://web.archive.org/web/{timestamp}id_/http://www.youtube.com/'
TIMESTAMP_FMT = '%Y%m%d%H%M%S'
USER_AGENT = 'backtube-frontpage/1.0'


def find_captures(target: datetime, window_hours: int, timeout: float) -> list[str]:
    """Return capture timestamps within ±``window_hours`` of ``target``,
    closest first."""

    start = target - timedelta(hours=window_hours)
    end = target + timedelta(hours=window_hours)
    response = requests.get(
        CDX_URL,
        params=[
            ('url', 'youtube.com'),
            ('from', start.strftime(TIMESTAMP_FMT)),
            ('to', end.strftime(TIMESTAMP_FMT)),
            ('filter', 'statuscode:200'),
            ('filter', 'mimetype:text/html'),
            ('fl', 'timestamp'),
            ('output', 'json'),
            ('limit', '500'),
        ],
        headers={'User-Agent': USER_AGENT},
        timeout=timeout,
    )
    response.raise_for_status()
    rows = response.json() if response.text.strip() else []
    return nearest_first([row[0] for row in rows[1:] if row], target)


def nearest_first(timestamps: list[str], target: datetime) -> list[str]:
    parsed: dict[str, datetime] = {}
    for ts in timestamps:
        try:
            parsed[ts] = datetime.strptime(ts, TIMESTAMP_FMT)
        except ValueError:
            continue
    return sorted(parsed, key=lambda ts: (abs(parsed[ts] - target), ts))


def download_capture(timestamp: str, timeout: float) -> str:
    """Download the raw (un-rewritten) capture HTML."""

    url = RAW_URL.format(timestamp=timestamp)
    logger.info('Downloading front page capture %s', url)
    response = requests.get(url, headers={'User-Agent': USER_AGENT}, timeout=timeout)
    response.raise_for_status()
    response.encoding = response.encoding or 'utf-8'
    return response.text


def parse_timestamp(timestamp: str) -> datetime:
    return datetime.strptime(timestamp, TIMESTAMP_FMT)
