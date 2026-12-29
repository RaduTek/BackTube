"""Legacy GData ``<media:content>`` stream descriptors.

A GData client advertises the formats it supports via the ``format`` query
param (comma-separated legacy *progressive* itags). Each requested itag maps
onto one of the quality tags BackTube can actually serve through
``/get_video?v=...&q=<quality>`` (which combines YouTube's separate streams,
see helpers/stream.py). We emit a ``<media:content>`` only for the requested itags that are
available for the video.

With ``delivery=live`` in the feed's URL, the stream URLs ask for fragmented MP4s.

Availability is checked at two depths (see the redesign plan):

- feeds (``resolve=False``)  -- cheap: use whatever the ``media`` store already
  cached; never hit the network. Unknown videos fall back to the full static
  quality set.
- single entry (``resolve=True``) -- accurate: ask ``player`` for the truly
  available formats (yt-dlp on a cache miss).
"""

from helpers import player, video_token
from helpers.gdata.params import requested_delivery
from helpers.player import QUALITY_FORMAT_MAP
from helpers.store import media as media_store


# Accepted request itags -> internal quality tag (includes common aliases so a
# client asking for e.g. WebM 720p (45) or FLV 360p (34) still resolves).
LEGACY_ITAG_QUALITY: dict[int, str] = {
    37: 'hd1080', 38: 'hd1080',
    22: 'hd720', 45: 'hd720',
    35: 'large', 44: 'large', 59: 'large', 78: 'large', 31: 'large', 32: 'large',
    18: 'medium', 34: 'medium', 43: 'medium', 3: 'medium', 8: 'medium',
    5: 'small', 36: 'small', 6: 'small', 28: 'small',
    17: 'light', 1: 'light', 2: 'light', 9: 'light',
}

# Itag preferred as ``isDefault`` when the client requested it (legacy iOS
# YouTube app plays format 3 -- MP4 -- by default).
_PREFERRED_DEFAULT_ITAGS = (3, 18, 34)

# Internal quality tag -> canonical legacy itag emitted as ``yt:format``.
QUALITY_LEGACY_ITAG: dict[str, int] = {
    'hd1080': 37,
    'hd720': 22,
    'large': 35,
    'medium': 18,
    'small': 5,
    'light': 17,
}

# Render order, best first, and the quality marked ``isDefault``.
_QUALITY_ORDER = ['hd1080', 'hd720', 'large', 'medium', 'small', 'light']
DEFAULT_QUALITY = 'medium'


def _candidate_qualities(video_id: str, *, resolve: bool) -> list[str]:
    """Quality tags available for a video, ordered best-first."""

    if resolve:
        available = {
            fmt['quality']
            for fmt in player.get_video_available_stream_formats(video_id)
        }
    else:
        formats = media_store.get_formats(video_id)
        if formats is not None:
            available = set(player.available_qualities_from_formats(formats))
        else:
            # Unknown to the media store -> advertise the full static set; real
            # availability is sorted out lazily by /get_video's own fallback.
            available = set(QUALITY_FORMAT_MAP)
    return [quality for quality in _QUALITY_ORDER if quality in available]


def build_media_contents(
    video_id: str,
    requested_itags: list[int] | None = None,
    *,
    resolve: bool = False,
) -> list[dict]:
    """Build the ``media_contents`` list the templates render as ``<media:content>``.

    ``requested_itags is None`` means the client sent no ``format`` filter, so
    every available quality is advertised. An explicit (possibly empty) list
    filters to the intersection of requested-and-available; an empty result
    renders no ``<media:content>`` at all.
    """

    qualities = _candidate_qualities(video_id, resolve=resolve)

    if requested_itags is None:
        pairs = [(QUALITY_LEGACY_ITAG[q], q) for q in qualities]
    else:
        # Emit the itag the client asked for (not our canonical one), so
        # clients that only recognise specific format numbers find a match.
        pairs = []
        seen: set[int] = set()
        for itag in requested_itags:
            quality = LEGACY_ITAG_QUALITY.get(itag)
            if quality in qualities and itag not in seen:
                seen.add(itag)
                pairs.append((itag, quality))

    if not pairs:
        return []

    default_itag = next(
        (i for pref in _PREFERRED_DEFAULT_ITAGS for i, _ in pairs if i == pref),
        None,
    )
    if default_itag is None:
        default_itag = next(
            (i for i, q in pairs if q == DEFAULT_QUALITY), pairs[0][0]
        )
    delivery = requested_delivery()
    return [
        {
            'url': video_token.video_url(video_id, quality, delivery=delivery),
            'type': 'video/mp4',
            'quality': quality,
            'yt_format': itag,
            'is_default': itag == default_itag,
        }
        for itag, quality in pairs
    ]
