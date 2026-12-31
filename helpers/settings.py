"""The settings that admins can change on the dashboard.

Saved values are in the ``settings`` collection, one doc per setting (``{_id: name, value,
updated_at, updated_by}``), and win over the environment variables. ``config`` gives them
out: it asks ``saved_values``, which every worker loads again every few seconds.
"""

from __future__ import annotations

import re
import threading
import time
from dataclasses import dataclass, field
from typing import Any

from config import config, use_saved_values
from logger import logger

from .flags import LAYOUTS
from .store import settings as settings_store

REFRESH_SECONDS = 5
# While the database is down, a load takes seconds to fail
RETRY_SECONDS = 30


@dataclass(frozen=True)
class Setting:
    name: str
    label: str
    help: str = ''
    kind: type = str  # str, bool, int or float
    choices: dict[str, str] = field(default_factory=dict)
    minimum: float = 0
    maximum: float = 1_000_000
    pattern: str = ''  # what texts have to match
    unit: str = ''

    def parse(self, text: str) -> Any:
        """The value of a form field. Raises ``ValueError`` with a message for the admin."""

        text = text.strip()
        if self.kind is bool:
            return text == 'true'
        if self.kind in (int, float):
            try:
                value = self.kind(text)
            except ValueError:
                raise ValueError('Enter a whole number.' if self.kind is int else 'Enter a number.') from None
        else:
            value = text
        if not self.is_valid(value):
            raise ValueError(self._requirement())
        return value

    def is_valid(self, value: Any) -> bool:
        if self.kind is bool:
            return isinstance(value, bool)
        if self.kind in (int, float):
            is_number = isinstance(value, (int, float) if self.kind is float else int) and not isinstance(value, bool)
            return is_number and self.minimum <= value <= self.maximum  # NaN isn't either
        if self.choices:
            return value in self.choices
        return isinstance(value, str) and re.fullmatch(self.pattern or '.*', value) is not None

    def _requirement(self) -> str:
        if self.kind in (int, float):
            return f'Enter a number from {self.minimum:g} to {self.maximum:g}.'
        return "That isn't valid."


@dataclass(frozen=True)
class Group:
    key: str
    title: str
    settings: tuple[Setting, ...]


_PLAYERS = {
    'html5': 'HTML5',
    'flash': 'Flash, of the same year as the layout',
    **{f'flash-{year}': f'Flash of {year}' for year in LAYOUTS},
}
_VERSION = r'\d+(\.\d+)+'

GROUPS = (
    Group('registration', 'Registration', (
        Setting('registration', 'Who can create an account', 'You make invite codes under "Invites".',
                choices={'closed': 'Nobody', 'invite': 'People with an invite code', 'open': 'Everyone'}),
    )),
    Group('layout', 'Layout and player', (
        Setting('layout', 'Default layout', 'For visitors who have not chosen one.',
                choices={'selector': 'Ask them to choose', **LAYOUTS}),
        Setting('player', 'Default player', 'Users can choose another one on the settings page.', choices=_PLAYERS),
        Setting('gdata_streaming', 'Stream videos to API clients',
                'Off, clients of the GData API wait for the complete file.', bool),
    )),
    Group('frontpage', 'Front page', (
        Setting('frontpage_scrape', 'Show front pages from the Wayback Machine',
                'Instead of videos of the time found by searching YouTube. Each takes several seconds to load the first time.', bool),
        Setting('frontpage_window_hours', 'Look for archived front pages within', kind=int, maximum=24 * 365, unit='hours'),
        Setting('frontpage_timeout', 'Wait for front page videos for up to', 'Then others are shown.', float,
                maximum=60, unit='seconds'),
        Setting('frontpage_playlist', 'Playlist to use when the searches fail', 'A playlist ID, or empty for none.',
                pattern=r'[\w-]{0,100}'),
        Setting('frontpage_api_playlist', "Use that playlist for the API's recently featured videos",
                'Off, the API shows the same videos as the home page.', bool),
    )),
    Group('recommendations', 'Recommendations', (
        Setting('recommendations', 'Recommend videos', 'Based on what each visitor watched. They can turn it off for themselves.', bool),
    )),
    Group('cache', 'Cache and cleanup', (
        Setting('store_ttl_minutes', 'Refresh data from YouTube after', kind=int, unit='minutes'),
        Setting('enable_proxy', 'Image and asset proxy',
                'Fetches files from the hosts in BACKTUBE_ALLOWED_PROXY_HOSTS.', bool),
        Setting('media_retention_days', 'Delete videos not watched for', '0 keeps them all.', float, unit='days'),
        Setting('proxy_retention_days', 'Delete proxied files after', '0 keeps them all.', float, unit='days'),
        Setting('cleanup_interval_hours', 'Clean up every', '0 turns the cleanup off.', float, unit='hours'),
        Setting('cleanup_grace_hours', 'Delete unknown files older than', 'Downloads in progress are unknown files too.',
                float, minimum=1, unit='hours'),
    )),
    Group('views', 'Views and video URLs', (
        Setting('view_cooldown_minutes', 'Count the same visitor again after',
                "For videos whose length isn't known, with signed URLs.", float, unit='minutes'),
        Setting('video_token_ttl_hours', 'Signed video URLs work for',
                'Only used with BACKTUBE_VIDEO_TOKEN_SECRET.', float, minimum=0.1, maximum=24 * 365, unit='hours'),
    )),
    Group('innertube', 'YouTube client versions', (
        Setting('innertube_web_version', 'www.youtube.com', 'Change these if YouTube starts rejecting them.', pattern=_VERSION),
        Setting('innertube_music_version', 'music.youtube.com', pattern=_VERSION),
    )),
)
SETTINGS = {setting.name: setting for group in GROUPS for setting in group.settings}


def group(key: str) -> Group | None:
    return next((group for group in GROUPS if group.key == key), None)


# --- reading --------------------------------------------------------------------------

_lock = threading.Lock()
_values: dict[str, Any] = {}
_next_load = 0.0
_loaded_once = False


def _load() -> None:
    global _values, _next_load, _loaded_once
    try:
        saved = settings_store.load()
        _values = {
            name: value for name, value in saved.items()
            if name in SETTINGS and SETTINGS[name].is_valid(value)
        }
        _next_load = time.monotonic() + REFRESH_SECONDS
    except Exception:
        logger.exception('settings: could not load the saved values, keeping the last ones')
        _next_load = time.monotonic() + RETRY_SECONDS
    _loaded_once = True


def saved_values() -> dict[str, Any]:
    """The saved values by setting name, at most a few seconds old."""

    if time.monotonic() >= _next_load:
        # One thread loads them. The others only wait for that if there are none yet.
        if _lock.acquire(blocking=not _loaded_once):
            try:
                if time.monotonic() >= _next_load:
                    _load()
            finally:
                _lock.release()
    return _values


def _reload() -> None:
    with _lock:
        _load()


use_saved_values(saved_values)


# --- the dashboard --------------------------------------------------------------------

def state() -> dict[str, dict[str, Any]]:
    """Each setting's ``value``, whether it is ``saved``, and the value it has ``unsaved``."""

    saved = saved_values()
    return {
        name: {'value': getattr(config, name), 'is_saved': name in saved, 'unsaved': config.unsaved(name)}
        for name in SETTINGS
    }


def save(entered: dict[str, str], user_id: str) -> dict[str, str]:
    """Save form values, or if any is wrong none of them. Returns the errors by name.

    Values that didn't change aren't saved, so that they still follow the environment.
    """

    errors, changes = {}, {}
    for name, text in entered.items():
        try:
            value = SETTINGS[name].parse(text)
        except ValueError as error:
            errors[name] = str(error)
            continue
        if value != getattr(config, name):
            changes[name] = value
    if not errors and changes:
        settings_store.save(changes, user_id)
        _reload()
    return errors


def reset(name: str) -> None:
    settings_store.delete(name)
    _reload()
