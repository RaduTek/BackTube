from typing import TypedDict
from flask import g, request

from config import config
from utils import is_boolean_string
from .parsers import parse_int


COOKIE_PREFIX = 'backtube_'
COOKIE_MAX_AGE = 365 * 24 * 60 * 60

class Flags(TypedDict):
    """User experience settings flags."""
    
    preferred_version: str
    preferred_player: str
    preferred_flash_version: str
    recommendations: str


# Layouts the user can choose from, by preferred_version value.
# Each needs a 460x322 screenshot in static/site_assets/backtube/versions/<value>.jpg.
# The quick layout switcher also looks for <value>-watch.jpg, <value>-playlist.jpg and
# <value>-channel.jpg, to show on those pages.
LAYOUTS = {
    '2009': '2009',
    '2010': '2010',
    '2011': '2011',
    '2012': '2012',
    '2013': '2013',
}

# Video players the user can choose from, by preferred_player value.
# "auto" is the server's default (config.player).
PLAYERS = {
    'auto': 'Auto',
    'html5': 'HTML5',
    'flash': 'Flash',
}

DEFAULT_FLAGS = Flags(
    # Used where a layout is needed but neither the user nor the server names one
    preferred_version='2012',
    preferred_player='auto',
    # "default", or a version from flash.SWF_URLS
    preferred_flash_version='default',
    # Whether to remember what the user watches and recommend videos
    recommendations='true',
)

def get_flags() -> Flags:
    """Return the user's experience settings flags from their cookies."""
    
    flags = {}
    flags.update(DEFAULT_FLAGS)

    # Load flags from cookies
    for key in flags.keys():
        cookie_name = COOKIE_PREFIX + key
        cookie_value = request.cookies.get(cookie_name)
        if cookie_value is not None:
            flags[key] = cookie_value
    
    return Flags(**flags)


def get_flag(key: str, default: str = '') -> str:
    """Return the value of a specific flag."""

    cookie_name = COOKIE_PREFIX + key
    cookie_value = request.cookies.get(cookie_name)

    if cookie_value is not None:
        return cookie_value
    
    return DEFAULT_FLAGS.get(key, default)


def has_unknown_layout() -> bool:
    """Whether the user's layout cookie names a layout that doesn't exist."""

    layout = request.cookies.get(COOKIE_PREFIX + 'preferred_version')
    return layout is not None and layout not in LAYOUTS


def chosen_layout() -> str | None:
    """The user's layout, or else the server's. ``None`` if the user still has to choose."""

    for layout in (request.cookies.get(COOKIE_PREFIX + 'preferred_version'), config.layout.strip()):
        if layout in LAYOUTS:
            return layout
    return None


def use_layout(layout: str) -> None:
    """Draw this request with a layout named in its URL, if that layout exists."""

    if layout in LAYOUTS:
        g.url_layout = layout


def url_layout() -> str | None:
    """The layout from ``use_layout``."""

    return g.get('url_layout')


def get_layout() -> str:
    """The layout to draw this request with, which always exists."""

    return url_layout() or chosen_layout() or DEFAULT_FLAGS['preferred_version']


def set_flag(response, key: str, value: str) -> None:
    """Save a flag in the browser's cookies."""

    response.set_cookie(
        COOKIE_PREFIX + key, value,
        max_age=COOKIE_MAX_AGE, path='/', samesite='Lax',
    )


def get_flag_bool(key: str, default: bool = False) -> bool:
    """Return the boolean value of a specific flag."""

    value = get_flag(key, str(default).lower())
    return is_boolean_string(value)


def get_flag_int(key: str, default: int = 0) -> int:
    """Return the integer value of a specific flag."""

    return parse_int(get_flag(key, str(default)), default)