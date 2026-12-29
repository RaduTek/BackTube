"""Signed video URLs, so that only URLs BackTube has issued play a video.

Everything here is off, and URLs stay unsigned, unless ``BACKTUBE_VIDEO_TOKEN_SECRET``
is set. An issued URL looks like::

    /get_video?v=ID&q=medium&pt=<player token>&exp=<expiry>&tok=<signature>

``tok`` signs the query string before it, exactly as issued. What a player adds has to
come after ``tok``; of that, only ``begin`` is used. ``/get_video`` redirects to a
``/media/...`` URL signed the same way, together with its path.

``exp`` counts seconds from 2026-01-01 UTC. ``pt`` is what a view is counted by
(``helpers/viewcount.py``). It stands for one page load, and all of the page's URLs for
a video share it. It starts with a hash that is the same every time that visitor loads
that video, followed by the time of the load.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import time
from datetime import timedelta
from urllib.parse import parse_qsl, urlencode

from flask import g, request
from werkzeug.datastructures import MultiDict

from config import config
from . import visitor

EPOCH = 1767225600  # 2026-01-01 00:00 UTC
# The Flash player asks /get_video_info for new URLs on pages left open for hours.
PAGE_TOKEN_TTL = timedelta(days=7)

# Parameters that players add to a signed URL, after ``tok``
_UNSIGNED_PARAMS = ('begin',)
# Length of the part of a player token that stands for the visitor and video
_VIEWER_LENGTH = 16


def enabled() -> bool:
    return bool(config.video_token_secret)


def _now() -> float:
    return time.time()


def _sign(purpose: str, text: str) -> str:
    """HMAC-SHA256 of ``text``. A signature for one purpose is never valid for another."""

    key = hashlib.sha256(b'backtube video token\n' + config.video_token_secret.encode()).digest()
    digest = hmac.new(key, f'{purpose}\n{text}'.encode(), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(digest).rstrip(b'=').decode()


def _is_signature(token: str, purpose: str, text: str) -> bool:
    return hmac.compare_digest(token.encode(), _sign(purpose, text).encode())


def _expiry(lifetime: timedelta) -> int:
    return int(_now() - EPOCH + lifetime.total_seconds())


def _is_current(expiry: str) -> bool:
    return expiry.isascii() and expiry.isdigit() and int(expiry) > _now() - EPOCH


def _url_lifetime() -> timedelta:
    return timedelta(hours=config.video_token_ttl_hours)


def view_window() -> timedelta:
    """How long a player token can keep requesting media, and so must be remembered.

    A page token can issue URLs until it expires, and each of those can start a
    ``/media`` URL until it expires.
    """

    return PAGE_TOKEN_TTL + 2 * _url_lifetime()


# --- player tokens ----------------------------------------------------------------------

def _viewer() -> str:
    """The visitor's ID, or for clients without one their address and user agent."""

    return visitor.visitor_id() or f'{visitor.client_address()}\n{request.headers.get("User-Agent", "")}'


def player_token(video_id: str) -> str:
    """This request's token for a video; every call in one request returns the same."""

    if 'player_token_time' not in g:
        g.player_token_time = int(_now() - EPOCH)
    viewer = _sign('player', f'{video_id}\n{_viewer()}')[:_VIEWER_LENGTH]
    return f'{viewer}{g.player_token_time}'


def viewer_of(pt: str) -> str:
    """The part of a player token that stays the same when the visitor returns."""

    return pt[:_VIEWER_LENGTH]


# --- stream URLs ----------------------------------------------------------------------

def _signed_query(purpose: str, params: dict[str, str]) -> str:
    query = urlencode({**params, 'exp': _expiry(_url_lifetime())})
    return f'{query}&tok={_sign(purpose, query)}'


def _verified_params(purpose: str) -> MultiDict | None:
    """This request's parameters if they are signed and current, else ``None``."""

    query, _, rest = request.query_string.decode('latin-1').partition('&tok=')
    token, _, extras = rest.partition('&')
    if not _is_signature(token, purpose, query):
        return None
    params = MultiDict(parse_qsl(query, keep_blank_values=True))
    if not _is_current(params.get('exp', '')):
        return None
    for name, value in parse_qsl(extras):
        if name in _UNSIGNED_PARAMS:
            params.setdefault(name, value)
    return params


def video_url(video_id: str, quality: str, container: str = '', pt: str = '') -> str:
    """The ``/get_video`` URL of a stream, for this request's visitor.

    ``pt`` keeps an earlier player token instead of making one.
    """

    params = {'v': video_id, 'q': quality}
    if container:
        params['container'] = container
    if not enabled():
        return f'/get_video?{urlencode(params)}'
    params['pt'] = pt or player_token(video_id)
    return f'/get_video?{_signed_query("video", params)}'


def video_params() -> MultiDict | None:
    """The parameters of a ``/get_video`` request, or ``None`` if it isn't allowed."""

    return _verified_params('video') if enabled() else request.args


def media_url(path: str, pt: str) -> str:
    """The URL of a downloaded file; ``path`` is relative to the media folder."""

    if not enabled():
        return f'/media/{path}'
    return f'/media/{path}?{_signed_query(f"media {path}", {"pt": pt})}'


def media_params(path: str) -> MultiDict | None:
    """The parameters of a ``/media`` request, or ``None`` if it isn't allowed."""

    return _verified_params(f'media {path}') if enabled() else request.args


# --- /get_video_info ------------------------------------------------------------------

def page_token(video_id: str, pt: str) -> str:
    """Lets the Flash player on a page ask for new URLs of the page's video."""

    expiry = _expiry(PAGE_TOKEN_TTL)
    return f'{pt}.{expiry}.{_sign("page", f"{video_id}\n{pt}\n{expiry}")}'


def verify_page_token(video_id: str, token: str) -> str | None:
    """The player token in a page token, or ``None`` if it isn't valid for the video."""

    parts = token.split('.')
    if len(parts) != 3:
        return None
    pt, expiry, signature = parts
    if not _is_signature(signature, 'page', f'{video_id}\n{pt}\n{expiry}') or not _is_current(expiry):
        return None
    return pt
