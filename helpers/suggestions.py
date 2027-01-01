"""Channels to subscribe to, for "Add Channels" and the home page of 2012: those of the
videos that the home page and its categories show. Nothing is loaded for the channels
themselves, so one without a stored picture has that of its video."""

from __future__ import annotations

from . import links, library
from .categoryfeeds import get_category_videos
from .recommendations import get_recommendations
from .store import channel as channel_store

RECOMMENDED_VIDEOS = 40
CATEGORY_VIDEOS = 60


def suggested_channels(year: int, category: str = '', limit: int = 20) -> list[dict]:
    """Channels of a category, or else of the visitor's recommendations and this week's
    most viewed videos. Leaves out those the user has subscribed to."""

    if category:
        videos = get_category_videos(category, year, CATEGORY_VIDEOS)
    else:
        videos = [*get_recommendations(RECOMMENDED_VIDEOS), *get_category_videos('trending', year, CATEGORY_VIDEOS)]
    found: dict[str, dict] = {}
    for video in videos:
        channel_id = video.get('channel_id') or ''
        if library.CHANNEL_ID.fullmatch(channel_id) and not library.is_subscribed(channel_id):
            found.setdefault(channel_id, video)
    chosen = dict(list(found.items())[:limit])
    records = channel_store.get_many(chosen)

    channels = []
    for channel_id, video in chosen.items():
        record = records.get(channel_id)
        channels.append({
            'id': channel_id,
            'name': (record and record.channel_name) or video.get('channel_name') or '',
            'url': links.channel_url(channel_id),
            'thumbnail_url': (record and record.thumbnail_url) or '',
            'video_thumbnail_url': links.video_thumbnail_url(video['id']),
            'description': (record and record.description) or video['title'],
        })
    return channels
