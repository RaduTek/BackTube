"""Atom response assembly and pagination helpers for the GData API."""

from typing import Callable

from flask import Response, render_template, request

from helpers.gdata.identity import GDataIdentity, gdata_identity


ATOM_CONTENT_TYPE = 'application/atom+xml; charset=utf-8'


def base_url() -> str:
    return request.url_root.rstrip('/')


def atom_response(template: str, **context) -> Response:
    context.setdefault('base_url', base_url())
    return Response(
        render_template(template, **context),
        content_type=ATOM_CONTENT_TYPE,
    )


def feed_links(
    *,
    self_url: str,
    alternate_url: str = '',
    next_url: str = '',
    extra: list[dict] | None = None,
) -> list[dict]:
    links = [
        {'rel': 'self', 'type': 'application/atom+xml', 'href': self_url},
    ]
    if alternate_url:
        links.append({
            'rel': 'alternate',
            'type': 'text/html',
            'href': alternate_url,
        })
    if next_url:
        links.append({
            'rel': 'next',
            'type': 'application/atom+xml',
            'href': next_url,
        })
    if extra:
        links.extend(extra)
    return links


def estimate_total(
    start_index: int,
    count: int,
    has_more: bool,
    known_total: int = 0,
) -> int:
    """GData ``openSearch:totalResults`` for feeds without a real count.

    Prefers an authoritative ``known_total``; otherwise reports at least the
    items seen so far, plus one when another page is known to exist (so the
    ``rel="next"`` link is emitted).
    """

    if known_total:
        return known_total
    total = start_index - 1 + count
    if has_more:
        total += 1
    return total


def collect_source_window(
    *,
    start_index: int,
    max_results: int,
    source_page_size: int,
    loader: Callable[[int], tuple[list[dict], bool]],
) -> tuple[list[dict], bool]:
    """Gather a GData window across differently-sized InnerTube source pages."""

    page_number, offset = _page_from_start_index(start_index, source_page_size)
    selected: list[dict] = []
    has_more = False

    while len(selected) < max_results:
        entries, has_next_page = loader(page_number)
        available = entries[offset:]
        needed = max_results - len(selected)
        selected.extend(available[:needed])

        consumed = offset + min(len(available), needed)
        has_more = consumed < len(entries) or has_next_page
        if len(selected) >= max_results or not has_next_page:
            break

        page_number += 1
        offset = 0

    return selected, has_more


def _page_from_start_index(
    start_index: int,
    page_size: int,
) -> tuple[int, int]:
    return ((start_index - 1) // page_size) + 1, (start_index - 1) % page_size


def author_context(
    *,
    author_data=None,
    author: GDataIdentity | None = None,
) -> dict:
    """Atom ``<author>`` feed-level context, never leaking a UC id as a name."""

    bu = base_url()
    if author_data:
        channel = author_data['channel']
        author = gdata_identity(
            channel_id=channel.get('channel_id', ''),
            channel_handle=channel.get('channel_handle', ''),
            channel_name=channel.get('channel_name', ''),
        )
    if not author:
        return {}
    user_ref = author.get('user_ref', '')
    return {
        'author_name': author.get('username', ''),
        'author_display_name': author.get('channel_name', ''),
        'author_uri': (
            f'{bu}/feeds/api/users/{user_ref}' if user_ref else ''
        ),
        'author_user_id': author.get('channel_id', ''),
    }


def video_feed_response(
    *,
    feed_id: str,
    title: str,
    entries: list[dict],
    total_results: int,
    start_index: int,
    max_results: int,
    updated: str,
    alternate_url: str = '',
    next_url: str = '',
    author_data=None,
    author: GDataIdentity | None = None,
    playlist: dict | None = None,
    feed_kind: str = '',
    extra_links: list[dict] | None = None,
) -> Response:
    context: dict = {
        'feed_id': feed_id,
        'title': title,
        'kind': feed_kind or ('playlistLink' if playlist else 'video'),
        'entry_kind': 'video',
        'entries': entries,
        'total_results': total_results,
        'start_index': start_index,
        'max_results': max_results,
        'updated': updated,
        'links': feed_links(
            self_url=request.url,
            alternate_url=alternate_url,
            next_url=next_url,
            extra=extra_links,
        ),
        'playlist': playlist,
    }
    context.update(author_context(author_data=author_data, author=author))
    return atom_response('api/feed.xml.j2', **context)
