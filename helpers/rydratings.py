from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Iterable, TypedDict

import requests

from config import config
from logger import logger

from .store import video as video_store, base as store_base


class RydRatings(TypedDict):
    """Rating data from Return YouTube Dislikes API."""
    id: str
    dateCreated: str
    likes: int
    rawDislikes: int
    rawLikes: int
    dislikes: int
    rating: float
    viewCount: int
    deleted: bool


_RYD_WORKERS = 8


def _empty_ratings(video_id: str) -> RydRatings:
    return {
        'id': video_id,
        'dateCreated': '',
        'likes': 0,
        'rawDislikes': 0,
        'rawLikes': 0,
        'dislikes': 0,
        'rating': 0.0,
        'viewCount': 0,
        'deleted': True,
    }


def _normalize_ratings(video_id: str, payload: dict) -> RydRatings:
    return {
        'id': str(payload.get('id') or video_id),
        'dateCreated': str(payload.get('dateCreated') or ''),
        'likes': int(payload.get('likes') or 0),
        'rawDislikes': int(payload.get('rawDislikes') or 0),
        'rawLikes': int(payload.get('rawLikes') or 0),
        'dislikes': int(payload.get('dislikes') or 0),
        'rating': float(payload.get('rating') or 0),
        'viewCount': int(payload.get('viewCount') or 0),
        'deleted': bool(payload.get('deleted', False)),
    }


def _fetch_ratings(video_id: str) -> RydRatings:
    """Fetch rating data from Return YouTube Dislikes."""

    url = f'https://returnyoutubedislikeapi.com/votes?videoId={video_id}'
    logger.debug(f'Fetching RYD ratings for {video_id}')
    try:
        response = requests.get(url, timeout=5)
        if response.status_code == 404:
            return _empty_ratings(video_id)
        response.raise_for_status()
        payload = response.json()
        if not isinstance(payload, dict):
            return _empty_ratings(video_id)
        return _normalize_ratings(video_id, payload)
    except (requests.RequestException, ValueError, TypeError):
        return _empty_ratings(video_id)


def _fetch_and_store_ratings(video_id: str) -> RydRatings:
    ratings = _fetch_ratings(video_id)
    video_store.merge(video_id, video_store.from_ryd(ratings), source='ryd')
    return ratings


def get_ratings(video_id: str, nocache: bool = False) -> RydRatings:
    """Return RYD ratings, cached on the video record in the MongoDB store."""

    if not video_id:
        return _empty_ratings(video_id)

    if not nocache:
        rec = video_store.get(video_id)
        if (
            rec is not None
            and rec.rydratings
            and store_base.is_fresh((rec.sources or {}).get('ryd'), config.store_ttl_minutes)
        ):
            return rec.rydratings  # type: ignore[return-value]

    return _fetch_and_store_ratings(video_id)


def get_ratings_for_videos(video_ids: Iterable[str]) -> dict[str, RydRatings]:
    """Load RYD ratings for many videos in parallel."""

    unique_ids = list(dict.fromkeys(video_id for video_id in video_ids if video_id))
    if not unique_ids:
        return {}

    results: dict[str, RydRatings] = {}
    workers = min(_RYD_WORKERS, len(unique_ids))
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {
            pool.submit(get_ratings, video_id): video_id
            for video_id in unique_ids
        }
        for future in as_completed(futures):
            video_id = futures[future]
            results[video_id] = future.result()

    return results
