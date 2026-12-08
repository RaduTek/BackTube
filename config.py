import os
from dataclasses import dataclass

from utils import is_boolean_string


@dataclass(frozen=True, slots=True)
class Config:
    version: str = '1.0.0'
    debug: bool = is_boolean_string(os.getenv('BACKTUBE_DEBUG', 'False'))
    debug_dump_responses: bool = is_boolean_string(os.getenv('BACKTUBE_DEBUG_DUMP_RESPONSES', 'False'))
    cache_dir: str = os.getenv('BACKTUBE_CACHE_DIR', 'cache')
    enable_proxy: bool = is_boolean_string(os.getenv('BACKTUBE_ENABLE_PROXY', 'True'))
    allowed_proxy_hosts: str = os.getenv('BACKTUBE_ALLOWED_PROXY_HOSTS', 'youtube.com,ytimg.com')
    mongo_uri: str = os.getenv('BACKTUBE_MONGO_URI', 'mongodb://localhost:27017')
    mongo_db: str = os.getenv('BACKTUBE_MONGO_DB', 'backtube')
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


config = Config()