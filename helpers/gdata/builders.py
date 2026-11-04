"""GData entity builders.

Each ``build_*`` turns an InnerTube/store value into the flat dict the
``templates/api/*.xml.j2`` macros render. All channel-identity fields go
through :func:`helpers.gdata.identity.gdata_identity`, and all playback links
through :func:`helpers.gdata.streams.build_media_contents`, so the two
historically-duplicated video builders are now one finalize step.
"""

from datetime import datetime, timezone

from helpers.gdata.identity import gdata_identity
from helpers.gdata.streams import build_media_contents
from helpers.innertube.channel import ChannelPageData, ChannelPlaylist
from helpers.innertube.playlist import PlaylistPageData, PlaylistVideo
from helpers.innertube.watch import WatchPageComment, WatchPageData
from helpers.links import video_thumbnail_url
from helpers.parsers import (
    datetime_to_iso8601,
    parse_count,
    parse_duration_seconds,
    parse_published_at,
    timestamp_to_iso8601,
)


def default_thumbnails(video_id: str, thumbnail_url: str = '') -> list[dict]:
    hq = thumbnail_url or video_thumbnail_url(video_id, hq=True)
    return [
        {'name': 'hqdefault', 'url': hq, 'width': 480, 'height': 360},
        {
            'name': 'poster',
            'url': video_thumbnail_url(video_id, hq=True),
            'width': 480,
            'height': 360,
        },
        {
            'name': 'default',
            'url': video_thumbnail_url(video_id),
            'width': 120,
            'height': 90,
        },
    ]


def _finalize_video(
    video: dict,
    *,
    requested_itags: list[int] | None,
    resolve: bool,
) -> dict:
    """Attach identity, thumbnails and playback links to a normalized video.

    This is the single place both the feed-item and watch paths converge on,
    so identity and format handling stay consistent everywhere.
    """

    video_id = str(video.get('id') or '')
    video['id'] = video_id
    video.update(gdata_identity(
        channel_id=str(video.get('channel_id') or ''),
        channel_handle=str(video.get('channel_handle') or ''),
        channel_name=str(video.get('channel_name') or ''),
    ))
    video.setdefault(
        'thumbnails',
        default_thumbnails(video_id, str(video.get('thumbnail_url') or '')),
    )
    if not video.get('published'):
        # Strict legacy parsers reject entries without <published>.
        video['published'] = datetime_to_iso8601(datetime.now(timezone.utc))
    video['media_contents'] = build_media_contents(
        video_id,
        requested_itags,
        resolve=resolve,
    )
    return video


def video_from_feed_item(
    entry: dict,
    *,
    requested_itags: list[int] | None = None,
    resolve: bool = False,
) -> dict:
    """Build a video from a search/related/channel/standard-feed ``FeedItem``."""

    video = dict(entry)
    published_at = video.get('published_at')
    if isinstance(published_at, str):
        try:
            published_at = datetime.fromisoformat(published_at)
        except ValueError:
            published_at = None
    if published_at is None:
        published_at = parse_published_at(
            entry.get('published_text') or entry.get('published_date_text') or ''
        )

    view_count = video.get('view_count')
    if not isinstance(view_count, int):
        view_count = parse_count(
            str(entry.get('viewcount_text') or view_count or ''),
            default=0,
        )

    video.update({
        'duration_seconds': video.get('duration_seconds') or parse_duration_seconds(
            entry.get('length_text') or entry.get('duration_text') or ''
        ),
        'view_count': view_count or 0,
        'published': datetime_to_iso8601(published_at),
        'comment_count': parse_count(
            str(entry.get('comment_count') or ''),
            default=0,
        ),
    })
    return _finalize_video(
        video,
        requested_itags=requested_itags,
        resolve=resolve,
    )


def video_from_watch(
    watch_data: WatchPageData,
    *,
    requested_itags: list[int] | None = None,
    resolve: bool = True,
) -> dict:
    """Build a video from watch-page data (the single-video entry path)."""

    video = watch_data['video']
    video_id = video['video_id']
    published_at = parse_published_at(video.get('published_date') or '')
    thumbnail_url = video_thumbnail_url(video_id, hq=True)
    return _finalize_video(
        {
            'id': video_id,
            'title': video.get('title') or '',
            'description': video.get('description') or '',
            'channel_name': video.get('channel_name') or '',
            'channel_id': video.get('channel_id') or '',
            'channel_handle': video.get('channel_handle') or '',
            'duration_seconds': parse_duration_seconds(video.get('duration') or ''),
            'view_count': parse_count(video.get('view_count'), default=0),
            'published': datetime_to_iso8601(published_at),
            'comment_count': parse_count(
                video.get('comments_count_text'),
                default=0,
            ),
            'comments_enabled': video.get('comments_enabled', True),
            'rydratings': watch_data.get('rydratings') or {},
            'like_count': parse_count(video.get('like_count'), default=0),
            'dislike_count': parse_count(video.get('dislike_count'), default=0),
            'thumbnail_url': thumbnail_url,
        },
        requested_itags=requested_itags,
        resolve=resolve,
    )


def video_from_playlist_entry(
    entry: PlaylistVideo,
    *,
    requested_itags: list[int] | None = None,
    resolve: bool = False,
) -> dict:
    """Build a video from a playlist entry."""

    video = _finalize_video(
        {
            'id': entry['video_id'],
            'title': entry.get('title') or '',
            'description': '',
            'url': entry.get('url') or '',
            'thumbnail_url': entry.get('thumbnail_url') or '',
            'channel_name': entry.get('channel_name') or '',
            'channel_id': entry.get('channel_id') or '',
            'channel_handle': entry.get('channel_handle') or '',
            'channel_url': entry.get('channel_url') or '',
            'duration_seconds': parse_duration_seconds(
                entry.get('length_text') or ''
            ),
            'view_count': parse_count(
                str(entry.get('viewcount_text') or ''),
                default=0,
            ),
            'comment_count': 0,
        },
        requested_itags=requested_itags,
        resolve=resolve,
    )
    video['playlist_position'] = entry.get('index', 0)
    return video


def build_comment(comment: WatchPageComment, video_id: str) -> dict:
    published_at = parse_published_at(comment.get('published_text') or '')
    published = datetime_to_iso8601(published_at)
    return {
        'id': comment.get('id') or '',
        'video_id': video_id,
        'text': comment.get('text') or '',
        'author_name': comment.get('author_name') or '',
        'author_handle': comment.get('author_handle') or '',
        'author_channel_id': comment.get('author_channel_id') or '',
        'published': published,
        'updated': published,
        'like_count': parse_count(comment.get('like_count'), default=0),
        'reply_count': parse_count(comment.get('reply_count'), default=0),
    }


def build_user(data: ChannelPageData) -> dict:
    channel = data['channel']
    joined = (channel.get('join_date') or '').strip()
    if joined.lower().startswith('joined '):
        joined = joined[7:]
    return {
        **channel,
        **gdata_identity(
            channel_id=channel.get('channel_id', ''),
            channel_handle=channel.get('channel_handle', ''),
            channel_name=channel.get('channel_name', ''),
        ),
        'published': datetime_to_iso8601(parse_published_at(joined)),
        'updated': timestamp_to_iso8601(data['fetched_at']),
        'subscriber_count': parse_count(
            channel.get('subscriber_count'),
            default=0,
        ),
        'video_count': parse_count(channel.get('video_count'), default=0),
        'view_count': parse_count(channel.get('view_count'), default=0),
    }


def build_playlist(
    playlist: ChannelPlaylist,
    channel_data: ChannelPageData,
) -> dict:
    channel = channel_data['channel']
    thumbnails = playlist.get('thumbnail_urls') or []
    return {
        'id': playlist['id'],
        'title': playlist.get('title') or '',
        'description': playlist.get('description') or '',
        'video_count': parse_count(playlist.get('video_count'), default=0),
        'thumbnail_url': thumbnails[0] if thumbnails else '',
        'updated': timestamp_to_iso8601(channel_data['fetched_at']),
        **gdata_identity(
            channel_id=channel.get('channel_id', ''),
            channel_handle=channel.get('channel_handle', ''),
            channel_name=channel.get('channel_name', ''),
        ),
    }


def playlist_from_feed_item(entry: dict, *, updated: str = '') -> dict:
    """Build a playlist-search ``playlistLink`` entry from a search ``FeedItem``.

    Feeds the ``playlist_entry`` macro. Unlike :func:`build_playlist`, the owner
    identity comes from the search entry itself (there is no channel-page
    context), and ``updated`` is the feed-level fetch time passed by the route.
    """

    return {
        'id': entry.get('id') or entry.get('playlist_id') or '',
        'title': entry.get('title') or '',
        'description': entry.get('description') or '',
        'video_count': parse_count(entry.get('video_count'), default=0),
        'thumbnail_url': entry.get('thumbnail_url') or '',
        'updated': updated,
        **gdata_identity(
            channel_id=str(entry.get('channel_id') or ''),
            channel_handle=str(entry.get('channel_handle') or ''),
            channel_name=str(entry.get('channel_name') or ''),
        ),
    }


def channel_from_feed_item(entry: dict, *, updated: str = '') -> dict:
    """Build a channel-search ``channel`` entry from a search ``FeedItem``.

    Feeds the ``channel_entry`` macro. Search results carry no subscriber/view
    statistics, so those default to zero.
    """

    identity = gdata_identity(
        channel_id=str(entry.get('channel_id') or entry.get('id') or ''),
        channel_handle=str(entry.get('channel_handle') or ''),
        channel_name=str(entry.get('channel_name') or entry.get('title') or ''),
    )
    return {
        'channel_url': entry.get('channel_url') or entry.get('url') or '',
        'description': entry.get('description') or '',
        'thumbnail_url': entry.get('thumbnail_url') or '',
        'video_count': parse_count(entry.get('video_count'), default=0),
        'subscriber_count': 0,
        'view_count': 0,
        'updated': updated,
        **identity,
    }


def build_playlist_metadata(
    playlist_page: PlaylistPageData,
    channel_data: ChannelPageData | None = None,
    *,
    feed_url: str = '',
) -> dict:
    metadata = playlist_page['playlist']
    first_video_id = metadata.get('first_video_id') or ''
    channel = channel_data['channel'] if channel_data else {}
    identity = gdata_identity(
        channel_id=(
            channel.get('channel_id') or metadata.get('owner_channel_id') or ''
        ),
        channel_handle=channel.get('channel_handle', ''),
        channel_name=channel.get('channel_name') or metadata.get('owner_name') or '',
    )
    return {
        'id': metadata['playlist_id'],
        'title': metadata.get('title') or '',
        'description': metadata.get('description') or '',
        'video_count': metadata.get('video_count') or 0,
        'thumbnail_url': (
            video_thumbnail_url(first_video_id) if first_video_id else ''
        ),
        'updated': timestamp_to_iso8601(playlist_page['fetched_at']),
        'feed_url': feed_url,
        **identity,
    }


def build_event(
    video: dict,
    *,
    identity,
    title: str,
    updated: str,
) -> dict:
    """Build a ``userEvent`` entry wrapping an already-built video dict."""

    return {
        'type': 'video_uploaded',
        'title': title,
        'updated': updated,
        'author_username': identity['username'],
        'author_user_ref': identity['user_ref'],
        'author_name': identity['channel_name'],
        'author_channel_id': identity['channel_id'],
        'video': video,
    }
