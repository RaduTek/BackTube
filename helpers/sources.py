"""Where a video's streams are on YouTube's servers.

yt-dlp looks a video up in a few seconds, and the URLs it finds then have to wait a few
more before YouTube serves them. So the URLs of the watch page's lookup are kept in the
media store, where ``/get_video`` finds them in any worker, and :func:`prefetch` looks a
video up while its page still loads. Only one worker looks a video up at a time.
"""

from __future__ import annotations

import re
import threading
import time
from urllib.parse import parse_qs, urlsplit

import requests
from yt_dlp import YoutubeDL

from logger import logger
from .store import media as media_store

# Itags that are streamed: H.264 from 1080p down to 144p, and AAC
ITAGS = ('137', '136', '135', '134', '133', '160', '140', '139')

_LOOKUP_TIMEOUT = 60   # seconds; also how long a crashed worker's claim lasts
_EXPIRY_MARGIN = 600   # stop using URLs this long before they expire
_MAX_WAIT = 30         # for YouTube to make the streams available

# Per-format fields we keep in the media store -- enough to resolve an itag to its
# original-language variant without persisting the (large, URL-bearing) raw dict.
_FORMAT_FIELDS = ('format_id', 'format_note', 'language_preference', 'language')

_CONTENT_RANGE = re.compile(rb'content-range: *bytes (\d+)-(\d+)/', re.IGNORECASE)

_session = requests.Session()


class SourceError(Exception):
    """YouTube doesn't offer the stream, or didn't send it."""


def formats_from_info(info: dict) -> list[dict]:
    """Reduce a raw yt-dlp info dict to the enriched per-format metadata we store."""

    formats: list[dict] = []
    for fmt in info.get('formats', []) or []:
        format_id = fmt.get('format_id')
        if format_id is None:
            continue
        formats.append({
            key: fmt.get(key)
            for key in _FORMAT_FIELDS
            if fmt.get(key) is not None
        } | {'format_id': str(format_id)})
    return formats


def sources_from_info(info: dict) -> dict[str, dict]:
    """``{format_id: {url, headers, version, available_at, expires_at}}`` of the streams we use."""

    sources = {}
    for fmt in info.get('formats', []) or []:
        format_id, url = str(fmt.get('format_id')), fmt.get('url')
        if format_id.split('-')[0] not in ITAGS or not url or fmt.get('protocol') != 'https':
            continue
        query = parse_qs(urlsplit(url).query)
        version, expires_at = query.get('lmt', [''])[0], query.get('expire', [''])[0]
        if version.isdigit() and expires_at.isdigit():
            sources[format_id] = {
                'url': url,
                'headers': dict(fmt.get('http_headers') or {}),
                'version': version,  # changes when YouTube encodes the video again
                'available_at': fmt.get('available_at') or 0,
                'expires_at': int(expires_at),
            }
    return sources


def _extract(video_id: str) -> dict:
    logger.info('Looking up %s with yt-dlp', video_id)
    return dict(YoutubeDL().extract_info(f'https://youtube.com/watch?v={video_id}', download=False))


def _is_usable(sources: dict[str, dict] | None, rejected: str = '') -> bool:
    return bool(sources) and all(
        source['url'] != rejected and source['expires_at'] - _EXPIRY_MARGIN > time.time()
        for source in sources.values()
    )


def lookup(video_id: str, rejected: str = '') -> tuple[list[dict], dict[str, dict]]:
    """Look a video up, or wait for whoever is doing so: ``(formats, sources)``.

    ``rejected`` is a URL that no longer works, so that the lookup it came from isn't used.
    """

    deadline = time.monotonic() + _LOOKUP_TIMEOUT
    while time.monotonic() < deadline:
        if media_store.claim_lookup(video_id, _LOOKUP_TIMEOUT):
            try:
                doc = media_store.get(video_id) or {}  # someone may have just finished
                if doc.get('formats') and _is_usable(doc.get('sources'), rejected):
                    return doc['formats'], doc['sources']
                info = _extract(video_id)
                formats, sources = formats_from_info(info), sources_from_info(info)
                media_store.set_formats(video_id, formats, sources)
                return formats, sources
            finally:
                media_store.release_lookup(video_id)
        time.sleep(0.2)
    raise SourceError(f'Timed out waiting for the lookup of {video_id}')


def get(video_id: str) -> dict[str, dict]:
    """The video's current sources, looking it up if there are none."""

    sources = (media_store.get(video_id) or {}).get('sources')
    return sources if _is_usable(sources) else lookup(video_id)[1]


def prefetch(video_id: str) -> None:
    """Look a video up in the background, if that is still needed."""

    def run() -> None:
        try:
            get(video_id)
        except Exception:
            logger.exception('Could not look up %s ahead of its playback', video_id)

    threading.Thread(target=run, name=f'lookup-{video_id}', daemon=True).start()


def fetch(video_id: str, format_id: str, version: str, start: int, stop: int) -> bytes:
    """Bytes ``start`` to ``stop`` (exclusive) of a stream."""

    return _request(video_id, format_id, version, f'{start}-{stop - 1}').content


def fetch_many(video_id: str, format_id: str, version: str, ranges: list[tuple[int, int]]) -> list[bytes]:
    """Several ``(start, stop)`` ranges of a stream, with a single request."""

    if len(ranges) == 1:
        return [fetch(video_id, format_id, version, *ranges[0])]
    wanted = ','.join(f'{start}-{stop - 1}' for start, stop in ranges)
    parts = _read_multipart(_request(video_id, format_id, version, wanted).content)
    try:
        return [parts[each] for each in ranges]
    except KeyError:
        raise SourceError(f'Not all requested parts of format {format_id} of {video_id} were sent') from None


def _read_multipart(body: bytes) -> dict[tuple[int, int], bytes]:
    """The parts of a ``multipart/byteranges`` answer by their ``(start, stop)``."""

    parts = {}
    position = 0
    while (end := body.find(b'\r\n\r\n', position)) >= 0:
        # The boundary, then the part's headers. Its data can contain anything, but has a known size.
        match = _CONTENT_RANGE.search(body, position, end)
        if not match:
            break
        start, stop = int(match[1]), int(match[2]) + 1
        data = body[end + 4:end + 4 + stop - start]
        if len(data) == stop - start:
            parts[start, stop] = data
        position = end + 4 + stop - start
    return parts


def _request(video_id: str, format_id: str, version: str, ranges: str) -> requests.Response:
    sources = get(video_id)
    failure = ''
    for attempt in range(2):
        source = sources.get(format_id)
        if source is None or source['version'] != version:
            raise SourceError(f'YouTube no longer has format {format_id} ({version}) of {video_id}')
        wait = max(0.0, min(_MAX_WAIT, source['available_at'] - time.time()))
        if wait:
            logger.debug('%s: waiting %.1f s until YouTube makes format %s available', video_id, wait, format_id)
        time.sleep(wait)
        started = time.monotonic()
        try:
            response = _session.get(
                source['url'],
                headers={**source['headers'], 'Range': f'bytes={ranges}'},
                timeout=(10, 30),
            )
        except requests.RequestException as error:
            failure = type(error).__name__  # its message has the URL, which has our address
            logger.warning('%s: fetching format %s failed: %s', video_id, format_id, failure)
            continue
        if response.status_code == 206:
            count = ranges.count(',') + 1
            logger.debug('%s: YouTube sent %.1f KB of format %s in %.2f s (%s)',
                         video_id, len(response.content) / 1024, format_id, time.monotonic() - started,
                         f'{count} ranges' if count > 1 else f'bytes {ranges}')
            return response
        failure = f'HTTP {response.status_code}'
        logger.warning('%s: fetching format %s failed: %s', video_id, format_id, failure)
        if response.status_code in (401, 403, 410) and attempt == 0:
            sources = lookup(video_id, rejected=source['url'])[1]
    raise SourceError(f'Could not fetch format {format_id} of {video_id}: {failure}')
