"""Recommended videos for each visitor, from what is related to the videos they watched.

Only the watched videos are stored (``helpers/store/history.py``). The recommendations are
worked out on every page load from the lists of related videos that the watch pages have
stored already, so they never wait for YouTube.
"""

from __future__ import annotations

import random
from collections import defaultdict
from datetime import datetime
from typing import Iterable

from flask import g

from config import config
from . import accounts, visitor
from .flags import get_flag_bool
from .innertube import FeedItem
from .innertube.watch import _related_feed_id
from .store import base as store_base, feed as feed_store, feed_resolve, history

# With fewer good ones than this, there are no recommendations at all.
MIN_VIDEOS = 8
# At most this many videos per channel, and more in long lists: one in every eight.
MAX_PER_CHANNEL = 2
CHANNEL_SHARE = 8

# How many of the latest watched videos count, and how many of the videos related to each.
WATCHED_COUNT = 30
RELATED_COUNT = 40
# Each watched video counts this much less than the one after it.
RECENCY_DECAY = 0.9
# The higher, the less the order of the related videos matters.
RANK_OFFSET = 10
# How far a score can randomly go up or down, so that the selection changes every hour.
JITTER = 0.25
# How many of the best videos to look up, for leaving out channels and unknown videos.
CANDIDATE_COUNT = 200


def enabled() -> bool:
    """Whether this server has recommendations and this visitor didn't turn them off."""

    return config.recommendations and get_flag_bool('recommendations')


def record_view(video_id: str) -> None:
    """Remember that this request's visitor watched a video.

    Clients without an ID, such as API apps, have no history. Users have one even if this
    server has no recommendations, unless they turned it off themselves.
    """

    if enabled() or accounts.current_user() and get_flag_bool('recommendations'):
        history.record(viewer(), video_id)


def viewer() -> str:
    """Whose history this request belongs to: the signed-in user's, or the browser's."""

    user = accounts.current_user()
    return history.user_viewer(user['_id']) if user else visitor.visitor_id()


def rank(watched: list[str], related: dict[str, Iterable[tuple[int, str]]], seed: str) -> list[str]:
    """The IDs of the videos to recommend, the best first.

    ``watched`` has the latest first, and ``related`` the positions and IDs of the videos
    related to each. Videos related to several watched ones add their scores up.
    """

    seen = set(watched)
    scores: dict[str, float] = defaultdict(float)
    for age, source in enumerate(watched):
        for position, video_id in related.get(source, ()):
            if video_id not in seen:
                scores[video_id] += RECENCY_DECAY ** age / (RANK_OFFSET + position)
    for video_id in scores:
        scores[video_id] *= random.Random(f'{seed}|{video_id}').uniform(1 - JITTER, 1 + JITTER)
    return sorted(scores, key=lambda video_id: (-scores[video_id], video_id))


def _related(watched: list[str]) -> dict[str, list[tuple[int, str]]]:
    sources = {_related_feed_id(video_id): video_id for video_id in watched}
    related = defaultdict(list)
    for entry in feed_store.get_first_entries(sources, RELATED_COUNT):
        if entry.get('type') == 'video' and entry.get('id'):
            related[sources[entry['feed_id']]].append((entry['position'], entry['id']))
    return related


def _candidates(now: datetime | None) -> list[FeedItem]:
    """Every video that could be recommended to this request's visitor, the best first."""

    viewer_id = viewer()
    if not viewer_id or not enabled():
        return []
    watched = history.watched(viewer_id)
    if not watched:
        return []

    hour = (now or store_base.now()).strftime('%Y-%m-%dT%H')
    ranked = rank(watched[:WATCHED_COUNT], _related(watched[:WATCHED_COUNT]), f'{viewer_id}|{hour}')
    seen = set(watched)  # older ones too
    entries = [{'id': video_id, 'type': 'video'} for video_id in ranked if video_id not in seen]

    videos = feed_resolve.resolve_feeditems(entries[:CANDIDATE_COUNT])
    return [video for video in videos if video['title']]


def get_recommendations(limit: int = MIN_VIDEOS, now: datetime | None = None) -> list[FeedItem]:
    """Up to ``limit`` videos for this request's visitor, or none if too little is known
    about them."""

    # A page of 2013 asks for them twice: for itself and for the guide
    if 'recommendation_candidates' not in g:
        g.recommendation_candidates = _candidates(now)

    max_per_channel = max(MAX_PER_CHANNEL, limit // CHANNEL_SHARE)
    videos: list[FeedItem] = []
    per_channel: dict[str, int] = defaultdict(int)
    for video in g.recommendation_candidates:
        channel = video['channel_id'] or video['channel_name']
        if channel and per_channel[channel] >= max_per_channel:
            continue
        per_channel[channel] += 1
        videos.append(video)
        if len(videos) == limit:
            break
    return videos if len(videos) >= MIN_VIDEOS else []
