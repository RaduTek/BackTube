"""Resolve thin feed entries back into the full TypedDict shapes templates expect.

Feed entries are stored as lightweight references (``{id, type, +extras}``). On read
we batch-fetch the referenced metadata from ``video_store`` / ``channel_store`` /
playlist feed docs and rebuild the exact ``FeedItem`` / ``PlaylistVideo`` /
``WatchPageComment`` / ``ChannelPlaylist`` fields the 2012 templates read, so
``pages/*`` and the templates stay unchanged.
"""

from __future__ import annotations

from typing import Any, Iterable

from .. import links
from . import video as video_store, channel as channel_store, feed as feed_store
from .db import get_collection, FEEDS_COLLECTION
from logger import logger


def _playlist_meta_from_feeditem(item: dict) -> dict:
    """Display metadata to record on a playlist feed doc seen as an entry in another feed."""

    return {
        'title': item.get('title'),
        'thumbnail_url': item.get('thumbnail_url'),
        'owner_name': item.get('channel_name'),
        'owner_url': item.get('channel_url'),
        'owner_channel_id': item.get('channel_id'),
        'video_count_text': item.get('video_count'),
    }


def to_feed_entry(item: dict) -> dict:
    """Map a parsed ``FeedItem`` to a thin feed entry, the inverse of ``resolve_feeditems``.

    Videos and channels are resolved from their own stores on read, so the caller
    must ``merge_many`` them. A playlist has no store of its own: its display
    metadata is upserted here onto its feed doc, and its count and preview videos
    are kept on the entry.
    """

    entry = {'id': item.get('id', ''), 'type': item.get('type', 'unknown')}
    if item.get('description_formatted'):
        entry['description_formatted'] = item['description_formatted']
    if item.get('type') == 'playlist':
        entry['video_count'] = item.get('video_count', '')
        entry['preview_video_ids'] = [
            p.get('id') for p in item.get('playlist_items', []) if p.get('id')
        ]
        feed_store.upsert_meta(item.get('id', ''), 'playlist', _playlist_meta_from_feeditem(item))
    return entry


def to_feed_entries(items: Iterable[dict]) -> list[dict]:
    return [to_feed_entry(item) for item in items]


def _video_url(video_id: str, playlist_id: str | None = None, index: Any = None) -> str:
    if playlist_id and index:
        return f'/watch?v={video_id}&list={playlist_id}&index={index}'
    return links.video_url(video_id, playlist_id)


def _playlist_docs(playlist_ids: Iterable[str]) -> dict[str, dict]:
    ids = [pid for pid in dict.fromkeys(playlist_ids) if pid]
    if not ids:
        return {}
    try:
        cursor = get_collection(FEEDS_COLLECTION).find({'_id': {'$in': ids}, 'type': 'playlist'})
        return {doc['_id']: doc for doc in cursor}
    except Exception:
        logger.exception('feed_resolve._playlist_docs failed (n=%d)', len(ids))
        return {}


def _video_feeditem(entry: dict, rec: video_store.VideoRecord | None, playlist_id: str | None) -> dict:
    vid = entry.get('id', '')
    index = entry.get('playlist_index')
    fi: dict[str, Any] = {
        'type': 'video',
        'id': vid,
        'url': _video_url(vid, playlist_id, index),
        'thumbnail_url': links.video_thumbnail_url(vid),
        'title': '',
        'channel_name': '',
        'channel_id': '',
        'channel_url': '',
        'channel_handle': '',
        'length_text': '',
        'viewcount_text': '',
        'published_text': '',
        'description': '',
    }
    if rec is not None:
        fi.update({
            'title': rec.title or '',
            'thumbnail_url': rec.thumbnail_url or fi['thumbnail_url'],
            'channel_name': rec.channel_name or '',
            'channel_id': rec.channel_id or '',
            'channel_url': rec.channel_url or (links.channel_url(rec.channel_id) if rec.channel_id else ''),
            'channel_handle': rec.channel_handle or '',
            'length_text': rec.length_text or '',
            'viewcount_text': rec.view_count_text or '',
            'published_text': rec.published_date or '',
            'description': rec.description_snippet or rec.description or '',
        })
        if rec.view_count is not None:
            fi['view_count'] = rec.view_count
        if rec.published_at is not None:
            fi['published_at'] = rec.published_at
        if rec.like_count:
            fi['like_count'] = rec.like_count
        if rec.rydratings:
            fi['rydratings'] = rec.rydratings
    if entry.get('description_formatted'):
        fi['description_formatted'] = entry['description_formatted']
    if index is not None:
        fi['playlist_index'] = index
    return fi


def _channel_feeditem(entry: dict, rec: channel_store.ChannelRecord | None) -> dict:
    cid = entry.get('id', '')
    fi: dict[str, Any] = {
        'type': 'channel',
        'id': cid,
        'title': '',
        'url': links.channel_url(cid),
        'channel_id': cid,
        'channel_url': links.channel_url(cid),
        'channel_name': '',
        'channel_handle': '',
        'thumbnail_url': '',
        'description': '',
        'video_count': entry.get('video_count', ''),
    }
    if rec is not None:
        fi.update({
            'title': rec.channel_name or '',
            'channel_name': rec.channel_name or '',
            'channel_handle': rec.channel_handle or '',
            'channel_url': rec.channel_url or fi['channel_url'],
            'url': rec.channel_url or fi['url'],
            'thumbnail_url': rec.thumbnail_url or '',
            'description': rec.description or '',
            'video_count': rec.video_count or entry.get('video_count', ''),
        })
    if entry.get('description_formatted'):
        fi['description_formatted'] = entry['description_formatted']
    return fi


def _playlist_feeditem(entry: dict, doc: dict | None, preview_recs: dict) -> dict:
    pid = entry.get('id', '')
    meta = (doc or {}).get('meta', {}) if doc else {}
    fi: dict[str, Any] = {
        'type': 'playlist',
        'id': pid,
        'playlist_id': pid,
        'url': f'/playlist?list={pid}',
        'playlist_url': f'/playlist?list={pid}',
        'title': meta.get('title', ''),
        'thumbnail_url': meta.get('thumbnail_url', ''),
        'channel_name': meta.get('owner_name', ''),
        'channel_url': meta.get('owner_url', ''),
        'channel_id': meta.get('owner_channel_id', ''),
        'video_count': entry.get('video_count') or meta.get('video_count_text') or '',
    }
    preview_ids = entry.get('preview_video_ids') or []
    if preview_ids:
        items = []
        for pvid in preview_ids:
            rec = preview_recs.get(pvid)
            items.append({
                'type': 'video',
                'id': pvid,
                'url': _video_url(pvid, pid),
                'thumbnail_url': (rec.thumbnail_url if rec else None) or links.video_thumbnail_url(pvid),
                'title': (rec.title if rec else '') or '',
                'length_text': (rec.length_text if rec else '') or '',
            })
        fi['playlist_items'] = items
    return fi


def resolve_feeditems(entries: list[dict], playlist_id: str | None = None) -> list[dict]:
    """Rebuild a list of mixed-type ``FeedItem``s from thin entries."""

    video_ids: list[str] = []
    channel_ids: list[str] = []
    playlist_ids: list[str] = []
    for e in entries:
        t = e.get('type')
        if t == 'video':
            video_ids.append(e.get('id', ''))
        elif t == 'channel':
            channel_ids.append(e.get('id', ''))
        elif t == 'playlist':
            playlist_ids.append(e.get('id', ''))
            video_ids.extend(e.get('preview_video_ids') or [])

    vrecs = video_store.get_many(video_ids)
    crecs = channel_store.get_many(channel_ids)
    pdocs = _playlist_docs(playlist_ids)

    out: list[dict] = []
    for e in entries:
        t = e.get('type')
        if t == 'video':
            out.append(_video_feeditem(e, vrecs.get(e.get('id', '')), playlist_id))
        elif t == 'channel':
            out.append(_channel_feeditem(e, crecs.get(e.get('id', ''))))
        elif t == 'playlist':
            out.append(_playlist_feeditem(e, pdocs.get(e.get('id', '')), vrecs))
    return out


def resolve_playlist_videos(entries: list[dict], playlist_id: str) -> list[dict]:
    """Rebuild ``PlaylistVideo`` entries (video metadata + playlist index)."""

    vrecs = video_store.get_many([e.get('id', '') for e in entries])
    out: list[dict] = []
    for e in entries:
        vid = e.get('id', '')
        rec = vrecs.get(vid)
        index = e.get('playlist_index', 0)
        out.append({
            'video_id': vid,
            'title': (rec.title if rec else '') or '',
            'url': _video_url(vid, playlist_id, index),
            'thumbnail_url': (rec.thumbnail_url if rec else None) or links.video_thumbnail_url(vid),
            'length_text': (rec.length_text if rec else '') or '',
            'viewcount_text': (rec.view_count_text if rec else '') or '',
            'channel_name': (rec.channel_name if rec else '') or '',
            'channel_id': (rec.channel_id if rec else '') or '',
            'channel_url': (rec.channel_url if rec else '') or '',
            'index': index,
        })
    return out


def resolve_comments(entries: list[dict]) -> list[dict]:
    """Rebuild ``WatchPageComment``s (self-contained on the entry)."""

    out: list[dict] = []
    for e in entries:
        author_channel_id = e.get('author_channel_id', '')
        comment = {
            'id': e.get('id', ''),
            'text': e.get('text', ''),
            'author_name': e.get('author_name', ''),
            'author_handle': e.get('author_handle', ''),
            'author_channel_id': author_channel_id,
            'author_channel_url': e.get('author_channel_url') or links.channel_url(author_channel_id),
            'author_avatar_url': e.get('author_avatar_url', ''),
            'published_text': e.get('published_text', ''),
            'like_count': e.get('like_count', ''),
            'reply_count': e.get('reply_count', ''),
            'is_pinned': e.get('is_pinned', False),
            'is_verified': e.get('is_verified', False),
            'is_creator': e.get('is_creator', False),
        }
        if e.get('pinned_text'):
            comment['pinned_text'] = e['pinned_text']
        out.append(comment)
    return out


def resolve_channel_playlists(entries: list[dict]) -> list[dict]:
    """Rebuild ``ChannelPlaylist``s from playlist feed-doc metadata."""

    pdocs = _playlist_docs([e.get('id', '') for e in entries])
    out: list[dict] = []
    for e in entries:
        pid = e.get('id', '')
        meta = (pdocs.get(pid) or {}).get('meta', {})
        out.append({
            'id': pid,
            'title': meta.get('title', ''),
            'url': f'/playlist?list={pid}',
            'play_all_url': meta.get('play_all_url', '') or f'/watch?v={meta.get("first_video_id", "")}&list={pid}',
            'description': meta.get('description', ''),
            'video_count': e.get('video_count') or meta.get('video_count_text') or '',
            'thumbnail_urls': meta.get('thumbnail_urls', []),
        })
    return out
