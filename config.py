import os
from dataclasses import dataclass
from typing import Any, Callable, Mapping

from utils import is_boolean_string


@dataclass(frozen=True, slots=True)
class Config:
    version: str = '1.0.0'
    debug: bool = is_boolean_string(os.getenv('BACKTUBE_DEBUG', 'False'))
    debug_dump_responses: bool = is_boolean_string(os.getenv('BACKTUBE_DEBUG_DUMP_RESPONSES', 'False'))
    # DEBUG, INFO, WARNING or ERROR. DEBUG also follows every fragment fetched from YouTube.
    log_level: str = os.getenv('BACKTUBE_LOG_LEVEL', 'DEBUG').upper()
    cache_dir: str = os.getenv('BACKTUBE_CACHE_DIR', 'cache')
    enable_proxy: bool = is_boolean_string(os.getenv('BACKTUBE_ENABLE_PROXY', 'True'))
    allowed_proxy_hosts: str = os.getenv('BACKTUBE_ALLOWED_PROXY_HOSTS', 'youtube.com,ytimg.com,yt3.googleusercontent.com,yt3.ggpht.com')
    mongo_uri: str = os.getenv('BACKTUBE_MONGO_URI', 'mongodb://localhost:27017')
    mongo_db: str = os.getenv('BACKTUBE_MONGO_DB', 'backtube')
    # Layout for visitors who haven't chosen one: a version such as "2012", or
    # "selector" to send them from the home page to the version switcher.
    layout: str = os.getenv('BACKTUBE_LAYOUT', 'selector')
    # Default video player: "html5", or "flash" for the layout's original SWF
    # (needs Flash Player or Ruffle). "flash-2009" to "flash-2013" pick a specific
    # version. Users can choose another player on the settings page, and
    # ``?player=`` overrides both per page view.
    player: str = os.getenv('BACKTUBE_PLAYER', 'html5')
    # Whether videos play while they are fetched from YouTube in clients of the GData API, and
    # any others but BackTube's own players. Off, those wait for the complete file.
    gdata_streaming: bool = is_boolean_string(os.getenv('BACKTUBE_GDATA_STREAMING', 'True'))
    # Single per-read freshness window for every data store (search, related,
    # comments, watch, channel, playlist feeds, and the video/channel/RYD
    # metadata records). Data that must never go stale -- the media store
    # (saved downloads), channel handle lookups, and the grow-only playlist /
    # channel-video feeds -- opts out explicitly and ignores this value.
    store_ttl_minutes: int = int(os.getenv('BACKTUBE_STORE_TTL', '30'))
    # InnerTube client versions sent to www.youtube.com (WEB) and
    # music.youtube.com (WEB_REMIX). Override when YouTube starts rejecting them.
    innertube_web_version: str = os.getenv('BACKTUBE_INNERTUBE_WEB_VERSION', '2.20260911.01.00')
    innertube_music_version: str = os.getenv('BACKTUBE_INNERTUBE_MUSIC_VERSION', '1.20261206.14.00')
    # Historical front page: the home page shows popular videos from the same week of
    # the template year, found by searching YouTube. With this on, it shows the
    # youtube.com front page archived by the Wayback Machine at the same date and hour
    # instead, which takes several seconds to load the first time.
    frontpage_scrape: bool = is_boolean_string(os.getenv('BACKTUBE_FRONTPAGE_SCRAPE', 'False'))
    # Playlist sampled (deterministically per hour) when the searches fail. Empty
    # disables it.
    frontpage_playlist: str = os.getenv('BACKTUBE_FRONTPAGE_PLAYLIST', '')
    # API standard feeds (recently_featured) use the playlist above if there is one, or
    # else the searches, and not the archived captures shown on the home page.
    frontpage_api_playlist: bool = is_boolean_string(os.getenv('BACKTUBE_FRONTPAGE_API_PLAYLIST', 'True'))
    # How far either side of the target hour to look for a capture.
    frontpage_window_hours: int = int(os.getenv('BACKTUBE_FRONTPAGE_WINDOW_HOURS', '12'))
    # Seconds a request waits for a first-time fetch before serving the
    # fallback; the fetch keeps going in the background and is stored.
    frontpage_timeout: float = float(os.getenv('BACKTUBE_FRONTPAGE_TIMEOUT', '8'))
    # Whether to remember what each visitor watches, to recommend videos on the home page.
    # Visitors can turn it off for themselves on the settings page.
    recommendations: bool = is_boolean_string(os.getenv('BACKTUBE_RECOMMENDATIONS', 'True'))
    # Who can register an account: "closed" (nobody), "invite" (with a code from an admin)
    # or "open" (everyone).
    registration: str = os.getenv('BACKTUBE_REGISTRATION', 'invite').strip().lower()
    # Cache cleanup (helpers/cleanup.py). Downloaded media expires this many days
    # after its last view (or its download, if never viewed) unless its media doc
    # has ``keep: true``; proxied responses expire this many days after they were
    # fetched. 0 turns that half of the cleanup off.
    media_retention_days: float = float(os.getenv('BACKTUBE_MEDIA_RETENTION_DAYS', '30'))
    proxy_retention_days: float = float(os.getenv('BACKTUBE_PROXY_RETENTION_DAYS', '30'))
    # How often one worker runs the cleanup; 0 disables the background run
    # (``python -m helpers.cleanup`` still works).
    cleanup_interval_hours: float = float(os.getenv('BACKTUBE_CLEANUP_INTERVAL_HOURS', '6'))
    # Files the database does not know about are removed only once they are this
    # old, so downloads and proxy writes still in progress are left alone.
    cleanup_grace_hours: float = float(os.getenv('BACKTUBE_CLEANUP_GRACE_HOURS', '6'))
    # Signed video URLs (helpers/video_token.py). While the secret is set, videos only
    # play from URLs that BackTube issued. Changing it invalidates them all.
    video_token_secret: str = os.getenv('BACKTUBE_VIDEO_TOKEN_SECRET', '')
    video_token_ttl_hours: float = float(os.getenv('BACKTUBE_VIDEO_TOKEN_TTL_HOURS', '12'))
    # With signed URLs, a visitor's next view of a video counts once the video's length
    # has passed since the last one. This is used when the length isn't known.
    view_cooldown_minutes: float = float(os.getenv('BACKTUBE_VIEW_COOLDOWN_MINUTES', '30'))


# Settings that admins can change on the dashboard (helpers/settings.py describes them).
# Everything else needs the environment, and mostly a restart.
EDITABLE = frozenset({
    'enable_proxy', 'layout', 'player', 'gdata_streaming', 'store_ttl_minutes',
    'innertube_web_version', 'innertube_music_version',
    'frontpage_scrape', 'frontpage_playlist', 'frontpage_api_playlist',
    'frontpage_window_hours', 'frontpage_timeout', 'recommendations',
    'media_retention_days', 'proxy_retention_days', 'cleanup_interval_hours', 'cleanup_grace_hours',
    'registration', 'video_token_ttl_hours', 'view_cooldown_minutes',
})

# Returns the values saved on the dashboard. Set by helpers/settings.py, which needs the
# database, which in turn needs this module.
_saved_values: Callable[[], Mapping[str, Any]] = dict


def use_saved_values(source: Callable[[], Mapping[str, Any]]) -> None:
    global _saved_values
    _saved_values = source


class LiveConfig(Config):
    """The configuration, with the values saved on the dashboard in place of the environment's.

    They can change at any time: read them where they are used, not when a module loads.
    """

    __slots__ = ()

    def __getattribute__(self, name: str) -> Any:
        if name in EDITABLE:
            saved = _saved_values()
            if name in saved:
                return saved[name]
        return object.__getattribute__(self, name)

    def unsaved(self, name: str) -> Any:
        """The environment's value of a setting, or else its default."""

        return object.__getattribute__(self, name)


config = LiveConfig()
