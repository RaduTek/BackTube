"""The links and embed code that the pages offer for sharing a video."""

from __future__ import annotations

from urllib.parse import quote, urlencode

from flask import request

from .flags import get_layout


def watch_url(video_id: str) -> str:
    """A video's page on this server."""

    return f'{request.url_root}watch?{urlencode({"v": video_id})}'


def youtube_url(video_id: str) -> str:
    return f'https://www.youtube.com/watch?{urlencode({"v": video_id})}'


def embed_url(video_id: str, version: str = '') -> str:
    """The embedded player's URL, for a layout's player or that of the layout in use."""

    return f'{request.url_root}embed/{quote(video_id, safe="")}?{urlencode({"version": version or get_layout()})}'


def services(video_id: str, title: str = '') -> list[dict[str, str]]:
    """Sites to share a video on. They get its YouTube URL, as this server may be private."""

    url = youtube_url(video_id)
    return [
        {'id': 'facebook', 'name': 'Facebook',
         'url': f'https://www.facebook.com/sharer.php?{urlencode({"u": url})}'},
        {'id': 'twitter', 'name': 'Twitter',
         'url': f'https://twitter.com/intent/tweet?{urlencode({"url": url, "text": title} if title else {"url": url})}'},
        {'id': 'reddit', 'name': 'Reddit',
         'url': f'https://www.reddit.com/submit?{urlencode({"url": url, "title": title} if title else {"url": url})}'},
    ]


def email_url(video_id: str, title: str = '') -> str:
    return f'mailto:?{urlencode({"subject": title, "body": youtube_url(video_id)}, quote_via=quote)}'
