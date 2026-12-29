"""Request/query parsing for the GData API.

Turns Flask ``request.args`` into the typed inputs the InnerTube layer and the
builders expect: GData pagination (``start-index``/``max-results``), the
``format`` itag filter, and the GData search-filter vocabulary.
"""

from urllib.parse import urlencode

from flask import has_request_context, request

from helpers.innertube.search import (
    SEARCH_DURATION_PROTO,
    SEARCH_SORT_PROTO,
    SEARCH_UPLOADED_PROTO,
    SearchFilters,
)
from helpers.parsers import parse_int, truthy


SEARCH_PAGE_SIZE = 20
MAX_RESULTS = 20

GDATA_ORDERBY = {
    'relevance': '',
    'published': 'video_date_uploaded',
    'viewCount': 'video_view_count',
    'rating': 'video_avg_rating',
}
# Uploads of a channel, as the sorts of its videos page. GData had no value for
# oldest first, so that one is ours.
GDATA_UPLOADS_ORDERBY = {
    'published': 'dd',
    'viewCount': 'p',
    'oldest': 'da',
}
GDATA_TIME = {
    'all_time': '',
    'today': 'd',
    'this_week': 'w',
    'this_month': 'm',
    'this_hour': 'h',
    'this_year': 'y',
}


def pagination(
    page_size: int = SEARCH_PAGE_SIZE,
    maximum: int = MAX_RESULTS,
) -> tuple[int, int]:
    """Return ``(start_index, max_results)`` from the GData query params."""

    start_index = parse_int(request.args.get('start-index'), 1, minimum=1)
    max_results = parse_int(
        request.args.get('max-results'),
        page_size,
        minimum=1,
        maximum=maximum,
    )
    return start_index, max_results


def page_from_start_index(
    start_index: int,
    page_size: int = SEARCH_PAGE_SIZE,
) -> tuple[int, int]:
    """Map a 1-based GData ``start-index`` to an InnerTube ``(page, offset)``."""

    return ((start_index - 1) // page_size) + 1, (start_index - 1) % page_size


def next_url(start_index: int, max_results: int, total_results: int) -> str:
    """Build the ``rel="next"`` href, or '' when there is no next page."""

    if start_index + max_results > total_results:
        return ''
    next_args = request.args.to_dict(flat=False)
    next_args['start-index'] = [str(start_index + max_results)]
    next_args['max-results'] = [str(max_results)]
    return f'{request.base_url}?{urlencode(next_args, doseq=True)}'


def requested_formats() -> list[int] | None:
    """Parse the ``format`` query param into a list of legacy itags.

    Returns ``None`` when the param is absent (no filter -> advertise all
    available formats). A present value yields the list of integer itags it
    contained, silently dropping blank/non-numeric tokens.
    """

    raw = request.args.get('format')
    if raw is None:
        raw = request.args.get('formats')
    if raw is None:
        return None
    itags: list[int] = []
    for token in raw.split(','):
        token = token.strip()
        if not token:
            continue
        try:
            itags.append(int(token))
        except ValueError:
            continue
    return itags


def requested_delivery() -> str:
    """The ``delivery`` query param: ``'live'``, or ``''`` for what the server is configured for.

    It isn't part of GData: clients that can play fragmented MP4s ask for them with it.
    """

    is_live = has_request_context() and request.args.get('delivery') == 'live'
    return 'live' if is_live else ''


def uploads_sort() -> str:
    """Map ``orderby`` of an uploads feed onto a channel video sort."""

    return GDATA_UPLOADS_ORDERBY.get(request.args.get('orderby', ''), 'dd')


def search_filters() -> SearchFilters:
    """Map GData search query params onto InnerTube ``SearchFilters``."""

    args = request.args
    search_sort = GDATA_ORDERBY.get(
        args.get('orderby', ''),
        args.get('search_sort', ''),
    )
    uploaded = GDATA_TIME.get(
        args.get('time', ''),
        args.get('uploaded', ''),
    )
    duration = args.get('duration') or args.get('search_duration') or ''
    license_value = (args.get('license') or '').strip().lower()

    return {
        'search_type': 'videos',
        'search_sort': search_sort if search_sort in SEARCH_SORT_PROTO else '',
        'uploaded': uploaded if uploaded in SEARCH_UPLOADED_PROTO else '',
        'search_duration': (
            duration if duration in SEARCH_DURATION_PROTO else ''
        ),
        'search_category': (
            args.get('category') or args.get('search_category') or ''
        ),
        'closed_captions': (
            truthy(args.get('caption')) or args.get('closed_captions') == '1'
        ),
        'high_definition': (
            truthy(args.get('hd')) or args.get('high_definition') == '1'
        ),
        'rental': (
            truthy(args.get('paid-content')) or args.get('rental') == '1'
        ),
        'creative_commons': license_value in {
            'cc', 'creativecommons', 'creative_commons',
        },
        'three_d': truthy(args.get('3d')),
    }
