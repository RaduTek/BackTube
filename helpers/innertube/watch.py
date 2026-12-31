from datetime import datetime, timedelta
from typing import cast, TypedDict
from typing_extensions import NotRequired
from urllib.parse import parse_qs, unquote, urlparse

from werkzeug.exceptions import HTTPException

from config import config
from . import client, FeedItem
from .. import links
from ..debug import debug_dump
from ..store import video as video_store, feed as feed_store, feed_resolve
from ..formats import format_duration
from ..parsers import (
    looks_like_view_count,
    parse_count,
    parse_published_at,
)
from .related import PAGE_SIZE as RELATED_PAGE_SIZE, first_suggestions, more_suggestions
from .search import _channel_handle_from_browse_endpoint, parse_innertube_search_item
from .utils import get_text, get_channel_from_byline, get_thumbnail_url
from ..rydratings import get_ratings, RydRatings


class VideoUnavailableError(HTTPException):
    """The video exists on YouTube's side but can't be watched (private,
    removed, ...). An ``HTTPException`` so Flask's error page shows the message.
    """

    def __init__(self, video_id: str, status: str, reason: str, message: str, code: int):
        self.video_id = video_id
        self.status = status
        self.reason = reason
        self.code = code
        super().__init__(description=message)


def check_playability(video_id: str, player_response: dict) -> None:
    """Raise ``VideoUnavailableError`` for private, age-restricted and removed
    videos.

    Other non-OK states (region block, upcoming live) are left to the
    existing code paths.
    """

    playability = player_response.get('playabilityStatus') or {}
    status = str(playability.get('status') or '')
    reason = str(playability.get('reason') or '')
    messages = ' '.join(str(m) for m in playability.get('messages') or [])

    if status == 'LOGIN_REQUIRED' and 'private' in f'{reason} {messages}'.lower():
        raise VideoUnavailableError(video_id, status, reason, 'This video is private.', 403)
    if status == 'LOGIN_REQUIRED' and 'confirm your age' in f'{reason} {messages}'.lower():
        raise VideoUnavailableError(
            video_id, status, reason,
            'This video is age-restricted and may be inappropriate for some users.',
            403,
        )
    if status == 'ERROR':
        message = reason or 'This video is unavailable.'
        if not message.endswith('.'):
            message += '.'
        raise VideoUnavailableError(video_id, status, reason, message, 404)


class FeaturedMusic(TypedDict):
    track: str
    artist: str
    album: str
    writers: NotRequired[str]


class FeaturedSocial(TypedDict):
    platform: str
    url: str


class Collaborator(TypedDict):
    channel_name: str
    channel_id: str
    channel_handle: str
    channel_url: str
    channel_thumbnail_url: str
    channel_is_verified: bool
    subscriber_count: str


class WatchPageComment(TypedDict):
    id: str
    text: str
    author_name: str
    author_handle: str
    author_channel_id: str
    author_channel_url: str
    author_avatar_url: str
    published_text: str
    like_count: str
    reply_count: str
    is_pinned: bool
    is_verified: bool
    is_creator: bool
    pinned_text: NotRequired[str]


class WatchPageComments(TypedDict):
    video_id: str
    comments: list[WatchPageComment]
    comments_token: str


class WatchPageVideo(TypedDict):
    video_id: str
    url: str
    title: str
    description: str

    channel_name: str
    channel_id: str
    channel_handle: str
    channel_url: str
    channel_thumbnail_url: str
    channel_is_verified: bool
    channel_is_creator: bool
    subscriber_count: str
    # Every channel credited on a collab video, the uploader first; empty for
    # single-channel videos.
    collaborators: list[Collaborator]

    view_count: str
    like_count: str
    dislike_count: str
    published_date: str
    duration: str

    comments_enabled: bool
    comments_count_text: str

    featured_music: list[FeaturedMusic]
    featured_socials: list[FeaturedSocial]

    category_name: str
    tags: list[str]


class WatchPageData(TypedDict):
    video_id: str
    video: WatchPageVideo
    rydratings: NotRequired[RydRatings]


class WatchPageRelated(TypedDict):
    video_id: str
    related: list[FeedItem]
    related_token: str


COMMENTS_PAGE_SIZE = 20


def _related_feed_id(video_id: str) -> str:
    return f'{video_id}:related'


def _comments_feed_id(video_id: str) -> str:
    return f'{video_id}:comments'


def _comment_entry(comment: dict) -> dict:
    """A comment is self-contained (not a metadata object): store all its fields."""

    entry = {'id': comment.get('id', ''), 'type': 'comment'}
    for key in (
        'text', 'author_name', 'author_handle', 'author_channel_id',
        'author_channel_url', 'author_avatar_url', 'published_text',
        'like_count', 'reply_count', 'is_pinned', 'is_verified', 'is_creator',
        'pinned_text',
    ):
        if key in comment:
            entry[key] = comment[key]
    return entry


def _related_fetch_batch(video_id: str):
    def fetch(continuation_token):
        page = get_watch_related_innertube(video_id, continuation_token or '')
        items = page['related']
        token = page.get('related_token') or None
        video_store.merge_many(items, source='related')
        # Without the video's own details there is nothing to compare them with
        if rec := video_store.get(video_id):
            video = video_store.to_watch_video(rec)
            if continuation_token:
                stored = feed_store.get_entries(_related_feed_id(video_id), 0, 1000)
                items, useful = more_suggestions(video, items, {entry['id'] for entry in stored})
                token = token if useful else None
            else:
                items = first_suggestions(video_id, video, items)
        return feed_store.Batch(
            entries=feed_resolve.to_feed_entries(items),
            continuation_token=token,
        )
    return fetch


def _comments_fetch_batch(video_id: str):
    def fetch(continuation_token):
        page = get_watch_comments_innertube(video_id, continuation_token or '')
        return feed_store.Batch(
            entries=[_comment_entry(c) for c in page['comments']],
            continuation_token=page.get('comments_token') or None,
        )
    return fetch


COMMENTS_PANEL_TARGET_ID = 'engagement-panel-comments-section'


def _get_engagement_panel(response: dict, target_id: str) -> dict:
    for panel in response.get('engagementPanels', []):
        renderer = panel.get('engagementPanelSectionListRenderer', {})
        if renderer.get('targetId') == target_id:
            return renderer
    return {}


def _get_structured_description_renderer(response: dict) -> dict:
    for panel in response.get('engagementPanels', []):
        content = panel.get('engagementPanelSectionListRenderer', {}).get('content', {})
        if structured := content.get('structuredDescriptionContentRenderer'):
            return structured
    return {}


def _clean_tracked_url(tracked_url: str) -> str:
    if not tracked_url:
        return ''

    parsed = urlparse(tracked_url)
    if parsed.hostname and 'youtube.com' in parsed.hostname and parsed.path == '/redirect':
        redirect_target = parse_qs(parsed.query).get('q', [''])[0]
        if redirect_target:
            return unquote(redirect_target)

    return tracked_url


def _extract_tracked_url(command: dict) -> str:
    metadata_url = (
        command.get('commandMetadata', {})
        .get('webCommandMetadata', {})
        .get('url', '')
    )
    if metadata_url:
        return metadata_url

    return command.get('urlEndpoint', {}).get('url', '')


def _parse_music_credits(video_attribute: dict) -> dict[str, str]:
    credits: dict[str, str] = {}
    dialog_messages = (
        video_attribute.get('overflowMenuOnTap', {})
        .get('innertubeCommand', {})
        .get('confirmDialogEndpoint', {})
        .get('content', {})
        .get('confirmDialogRenderer', {})
        .get('dialogMessages', [])
    )
    if not dialog_messages:
        return credits

    runs = dialog_messages[0].get('runs', [])
    index = 0
    while index < len(runs):
        run = runs[index]
        label_text = run.get('text', '')
        if run.get('bold') and label_text.strip(': \n'):
            label = label_text.strip(': ').lower()
            index += 1
            while index < len(runs) and runs[index].get('bold'):
                index += 1
            if index < len(runs):
                value = runs[index].get('text', '').strip()
                if value and value != '\n\n':
                    credits[label] = value
        index += 1

    return credits


def _parse_featured_music(response: dict) -> list[FeaturedMusic]:
    featured_music: list[FeaturedMusic] = []

    for item in _get_structured_description_renderer(response).get('items', []):
        card_list = item.get('horizontalCardListRenderer', {})
        for card in card_list.get('cards', []):
            video_attribute = card.get('videoAttributeViewModel', {})
            if not video_attribute:
                continue

            credits = _parse_music_credits(video_attribute)
            music_entry: FeaturedMusic = {
                'track': video_attribute.get('title', ''),
                'artist': video_attribute.get('subtitle', ''),
                'album': video_attribute.get('secondarySubtitle', {}).get('content', ''),
            }
            if writers := credits.get('writers'):
                music_entry['writers'] = writers
            featured_music.append(music_entry)

    return featured_music


def _parse_featured_socials(response: dict) -> list[FeaturedSocial]:
    featured_socials: list[FeaturedSocial] = []

    for item in _get_structured_description_renderer(response).get('items', []):
        infocards = item.get('videoDescriptionInfocardsSectionRenderer', {})
        for button in infocards.get('creatorCustomUrlButtons', []):
            button_view = button.get('buttonViewModel', {})
            platform = button_view.get('title', '')
            tracked_url = _extract_tracked_url(
                button_view.get('onTap', {})
                .get('innertubeCommand', {})
            )
            url = _clean_tracked_url(tracked_url)
            if platform and url:
                featured_socials.append({
                    'platform': platform,
                    'url': url,
                })

    return featured_socials


def _parse_channel_badges(badges: list[dict]) -> tuple[bool, bool]:
    channel_is_verified = False
    channel_is_creator = False

    for badge in badges:
        style = badge.get('metadataBadgeRenderer', {}).get('style', '')
        if style == 'BADGE_STYLE_TYPE_VERIFIED':
            channel_is_verified = True
        elif style == 'BADGE_STYLE_TYPE_VERIFIED_ARTIST':
            channel_is_creator = True
            channel_is_verified = True

    return channel_is_verified, channel_is_creator


_BIDI_MARKS = str.maketrans('', '', '\u200e\u200f\u2066\u2067\u2068\u2069')


def _parse_collaborators(owner_renderer: dict) -> list[Collaborator]:
    """Collab videos have no owner ``title``; the owner link opens a
    "Collaborators" dialog listing each credited channel instead.
    """

    list_items = (
        owner_renderer.get('navigationEndpoint', {})
        .get('showDialogCommand', {})
        .get('panelLoadingStrategy', {})
        .get('inlineContent', {})
        .get('dialogViewModel', {})
        .get('customContent', {})
        .get('listViewModel', {})
        .get('listItems', [])
    )

    collaborators: list[Collaborator] = []
    for entry in list_items:
        item = entry.get('listItemViewModel', {})
        title = item.get('title', {})
        browse_endpoint: dict = {}
        for run in title.get('commandRuns', []):
            browse_endpoint = (
                run.get('onTap', {}).get('innertubeCommand', {}).get('browseEndpoint', {})
            )
            if browse_endpoint:
                break
        channel_id = browse_endpoint.get('browseId', '')
        if not channel_id:
            continue

        # Subtitle reads "@handle • 369K subscribers", wrapped in bidi marks.
        subtitle = item.get('subtitle', {}).get('content', '').translate(_BIDI_MARKS)
        handle = _channel_handle_from_browse_endpoint(browse_endpoint)
        subscriber_count = ''
        for part in (p.strip() for p in subtitle.split('•')):
            if part.startswith('@'):
                handle = handle or part[1:]
            elif part:
                subscriber_count = part

        is_verified = any(
            source.get('clientResource', {}).get('imageName') == 'CHECK_CIRCLE_FILLED'
            for run in title.get('attachmentRuns', [])
            for source in (
                run.get('element', {}).get('type', {}).get('imageType', {})
                .get('image', {}).get('sources', [])
            )
        )

        avatar_sources = (
            item.get('leadingAccessory', {}).get('avatarViewModel', {})
            .get('image', {}).get('sources', [])
        )

        collaborators.append(Collaborator(
            channel_name=title.get('content', ''),
            channel_id=channel_id,
            channel_handle=handle,
            channel_url=links.channel_url(channel_id),
            channel_thumbnail_url=get_thumbnail_url(avatar_sources),
            channel_is_verified=is_verified,
            subscriber_count=subscriber_count,
        ))

    return collaborators


def _get_comments_continuation_token(comments_panel: dict) -> str:
    for section in (
        comments_panel.get('content', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    ):
        for item in section.get('itemSectionRenderer', {}).get('contents', []):
            if continuation := item.get('continuationItemRenderer'):
                return (
                    continuation.get('continuationEndpoint', {})
                    .get('continuationCommand', {})
                    .get('token', '')
                )
    return ''


def _parse_comments_info(response: dict) -> tuple[bool, str]:
    comments_panel = _get_engagement_panel(response, COMMENTS_PANEL_TARGET_ID)
    if not comments_panel:
        return False, ''

    header = comments_panel.get('header', {}).get('engagementPanelTitleHeaderRenderer', {})
    comments_count_text = get_text(header.get('contextualInfo'))
    continuation_token = _get_comments_continuation_token(comments_panel)

    for section in (
        comments_panel.get('content', {})
        .get('sectionListRenderer', {})
        .get('contents', [])
    ):
        for item in section.get('itemSectionRenderer', {}).get('contents', []):
            message = item.get('messageRenderer', {})
            message_text = get_text(message.get('text')).lower()
            if 'comment' in message_text and 'turned off' in message_text:
                return False, comments_count_text

    return bool(continuation_token), comments_count_text


def _build_comment_entity_map(response: dict) -> dict[str, dict]:
    entities: dict[str, dict] = {}
    for mutation in (
        response.get('frameworkUpdates', {})
        .get('entityBatchUpdate', {})
        .get('mutations', [])
    ):
        if entity_key := mutation.get('entityKey'):
            entities[entity_key] = mutation.get('payload', {})
    return entities


def _author_handle_from_text(value: str) -> str:
    value = (value or '').strip()
    if value.startswith('@'):
        return value.removeprefix('@')
    return ''


def _parse_comment_author_handle(
    *,
    browse_endpoint: dict | None = None,
    command: dict | None = None,
    author_text: str = '',
) -> str:
    if browse_endpoint:
        if handle := _channel_handle_from_browse_endpoint(browse_endpoint):
            return handle
    if command:
        for candidate in (
            command.get('browseEndpoint', {}),
            command.get('innertubeCommand', {}).get('browseEndpoint', {}),
            command.get('channelCommand', {}).get('innertubeCommand', {}).get('browseEndpoint', {}),
        ):
            if handle := _channel_handle_from_browse_endpoint(candidate):
                return handle
    return _author_handle_from_text(author_text)


def _parse_comment_renderer(
    comment_renderer: dict,
    replies_renderer: dict | None = None,
    *,
    is_pinned: bool = False,
    pinned_text: str = '',
) -> WatchPageComment:
    author_endpoint = comment_renderer.get('authorEndpoint', {})
    author_channel_id = author_endpoint.get(
        'browseEndpoint', {}
    ).get('browseId', '')
    if not author_channel_id:
        author_channel_id = comment_renderer.get('authorChannelId', {}).get('simpleText', '')

    reply_count = ''
    if replies_renderer:
        reply_count = get_text(
            replies_renderer.get('viewReplies', {})
            .get('buttonRenderer', {})
            .get('text', {})
        )

    author_text = get_text(comment_renderer.get('authorText'))
    author_handle = _parse_comment_author_handle(
        browse_endpoint=author_endpoint.get('browseEndpoint', {}),
        command=author_endpoint,
        author_text=author_text,
    )
    author_name = author_text.removeprefix('@')

    comment: WatchPageComment = {
        'id': comment_renderer.get('commentId', ''),
        'text': get_text(comment_renderer.get('contentText')),
        'author_name': author_name,
        'author_handle': author_handle,
        'author_channel_id': author_channel_id,
        'author_channel_url': links.channel_url(author_channel_id),
        'author_avatar_url': get_text(comment_renderer.get('authorThumbnail', {})),
        'published_text': get_text(comment_renderer.get('publishedTimeText')),
        'like_count': get_text(comment_renderer.get('voteCount', {})).strip(),
        'reply_count': reply_count,
        'is_pinned': is_pinned,
        'is_verified': False,
        'is_creator': comment_renderer.get('authorIsChannelOwner', False),
    }
    if pinned_text:
        comment['pinned_text'] = pinned_text
    return comment


def _parse_comment_view_model(
    comment_thread: dict,
    entities: dict[str, dict],
) -> WatchPageComment | None:
    view_model = comment_thread.get('commentViewModel', {}).get('commentViewModel', {})
    if not view_model:
        return None

    payload = entities.get(view_model.get('commentKey', ''), {}).get('commentEntityPayload', {})
    if not payload:
        return None

    properties = payload.get('properties', {})
    author = payload.get('author', {})
    toolbar = payload.get('toolbar', {})
    channel_id = author.get('channelId', '')
    pinned_text = view_model.get('pinnedText', '')
    display_name = author.get('displayName', '')
    author_handle = _parse_comment_author_handle(
        command=author,
        author_text=display_name,
    )

    comment: WatchPageComment = {
        'id': properties.get('commentId', view_model.get('commentId', '')),
        'text': properties.get('content', {}).get('content', ''),
        'author_name': display_name.removeprefix('@'),
        'author_handle': author_handle,
        'author_channel_id': channel_id,
        'author_channel_url': links.channel_url(channel_id),
        'author_avatar_url': author.get('avatarThumbnailUrl', ''),
        'published_text': properties.get('publishedTime', ''),
        'like_count': (toolbar.get('likeCountNotliked', '') or toolbar.get('likeCountLiked', '')).strip(),
        'reply_count': toolbar.get('replyCount', ''),
        'is_pinned': bool(pinned_text),
        'is_verified': author.get('isVerified', False),
        'is_creator': author.get('isCreator', False),
    }
    if pinned_text:
        comment['pinned_text'] = pinned_text
    return comment


def _parse_comment_thread(comment_thread: dict, entities: dict[str, dict]) -> WatchPageComment | None:
    if comment := _parse_comment_view_model(comment_thread, entities):
        return comment

    comment_renderer = comment_thread.get('comment', {}).get('commentRenderer', {})
    if not comment_renderer:
        return None

    return _parse_comment_renderer(
        comment_renderer,
        comment_thread.get('replies', {}).get('commentRepliesRenderer', {}),
        is_pinned=comment_thread.get('renderingPriority') == 'RENDERING_PRIORITY_PINNED_COMMENT',
    )


def _get_comments_continuation_items(response: dict) -> list[dict]:
    items: list[dict] = []
    for endpoint in response.get('onResponseReceivedEndpoints', []):
        if action := endpoint.get('reloadContinuationItemsCommand'):
            items.extend(action.get('continuationItems', []))
        if action := endpoint.get('appendContinuationItemsAction'):
            items.extend(action.get('continuationItems', []))
    return items


def _get_comments_page_token(items: list[dict]) -> str:
    for item in reversed(items):
        if continuation := item.get('continuationItemRenderer'):
            token = (
                continuation.get('continuationEndpoint', {})
                .get('continuationCommand', {})
                .get('token', '')
            )
            if token:
                return token
            token = (
                continuation.get('button', {})
                .get('buttonRenderer', {})
                .get('command', {})
                .get('continuationCommand', {})
                .get('token', '')
            )
            if token:
                return token
    return ''


def parse_watch_comments(response: dict) -> tuple[list[WatchPageComment], str]:
    """Parse a page of comments from an innertube next continuation response."""

    entities = _build_comment_entity_map(response)
    items = _get_comments_continuation_items(response)
    comments: list[WatchPageComment] = []

    for item in items:
        if comment_thread := item.get('commentThreadRenderer'):
            if comment := _parse_comment_thread(comment_thread, entities):
                comments.append(comment)
        elif comment_renderer := item.get('commentRenderer'):
            comments.append(_parse_comment_renderer(comment_renderer))

    return comments, _get_comments_page_token(items)


def _fetch_initial_comments(video_id: str, response: dict) -> tuple[list[WatchPageComment], str]:
    comments_panel = _get_engagement_panel(response, COMMENTS_PANEL_TARGET_ID)
    initial_token = _get_comments_continuation_token(comments_panel)
    if not initial_token:
        return [], ''

    comments_response = client.next(continuation=initial_token)
    debug_dump("watch", comments_response, f"innertube_next_comments_initial_{video_id}")

    return parse_watch_comments(comments_response)


def _get_watch_result_contents(response: dict) -> list[dict]:
    return (
        response.get('contents', {})
        .get('twoColumnWatchNextResults', {})
        .get('results', {})
        .get('results', {})
        .get('contents', [])
    )


def _find_renderer(contents: list[dict], renderer_key: str) -> dict:
    for item in contents:
        if renderer := item.get(renderer_key):
            return renderer
    return {}


def _get_related_result_items(response: dict) -> list[dict]:
    if secondary_results := (
        response.get('contents', {})
        .get('twoColumnWatchNextResults', {})
        .get('secondaryResults', {})
        .get('secondaryResults', {})
        .get('results', [])
    ):
        return secondary_results

    items: list[dict] = []
    for endpoint in response.get('onResponseReceivedEndpoints', []):
        if action := endpoint.get('appendContinuationItemsAction'):
            items.extend(action.get('continuationItems', []))
    for command in response.get('onResponseReceivedCommands', []):
        if action := command.get('appendContinuationItemsAction'):
            items.extend(action.get('continuationItems', []))
    return items


def _get_related_continuation_token(items: list[dict]) -> str:
    for item in items:
        if continuation := item.get('continuationItemRenderer'):
            return (
                continuation.get('continuationEndpoint', {})
                .get('continuationCommand', {})
                .get('token', '')
            )
    return ''


def _get_related_metadata_parts(item: dict) -> list[dict]:
    lockup = item.get('lockupViewModel', {})
    return [
        part
        for row in (
            lockup.get('metadata', {})
            .get('lockupMetadataViewModel', {})
            .get('metadata', {})
            .get('contentMetadataViewModel', {})
            .get('metadataRows', [])
        )
        for part in row.get('metadataParts', [])
    ]


def _parse_related_video_metadata(item: dict, entry: FeedItem) -> None:
    view_count: int | None = None
    published_at: datetime | None = None

    for part in _get_related_metadata_parts(item):
        text = part.get('text', {})
        content = text.get('content', '')
        accessibility_label = (
            text.get('accessibilityLabel', '')
            or text.get('accessibility', {})
            .get('accessibilityData', {})
            .get('label', '')
        )
        for value in (accessibility_label, content):
            if not value:
                continue
            if (
                view_count is None
                and looks_like_view_count(value)
            ):
                view_count = parse_count(value, default=None)
            if published_at is None:
                published_at = parse_published_at(value)

    if view_count is None:
        view_count = parse_count(
            entry.get('viewcount_text', ''),
            default=None,
        )
    if published_at is None:
        published_at = parse_published_at(
            entry.get('published_text', '')
        )

    if view_count is not None:
        entry['view_count'] = view_count
    if published_at is not None:
        entry['published_at'] = published_at


def parse_watch_related(response: dict) -> tuple[list[FeedItem], str]:
    """Parse watch page suggestions from an initial or continuation next response."""

    items = _get_related_result_items(response)
    suggestions: list[FeedItem] = []
    for item in items:
        if entry := parse_innertube_search_item(item):
            # Mixes aren't supported yet: they have no playlist page to link to.
            if entry['type'] == 'playlist' and links.is_mix_playlist(entry['id']):
                continue
            if entry['type'] == 'video':
                _parse_related_video_metadata(item, entry)
            suggestions.append(entry)

    return suggestions, _get_related_continuation_token(items)


def _parse_view_count(video_primary_info: dict) -> str:
    view_count_text = get_text(
        video_primary_info.get('viewCount', {})
        .get('videoViewCountRenderer', {})
        .get('viewCount', {})
    )
    return view_count_text.split()[0] if view_count_text else ''


def _parse_like_dislike_counts(video_actions: dict) -> tuple[str, str]:
    like_count = ''
    dislike_count = ''

    def walk(obj: object) -> None:
        nonlocal like_count, dislike_count
        if isinstance(obj, dict):
            button = obj.get('buttonViewModel', {})
            icon_name = button.get('iconName')
            if icon_name == 'LIKE' and not like_count:
                like_count = button.get('title', '')
            elif icon_name == 'DISLIKE' and not dislike_count:
                dislike_count = button.get('title', '')
            for value in obj.values():
                walk(value)
        elif isinstance(obj, list):
            for value in obj:
                walk(value)

    walk(video_actions)

    # Ignore values if not numeric (for videos with hidden ratings)
    if len(like_count) > 0 and not like_count[0].isdigit():
        like_count = ''

    if len(dislike_count) > 0 and not dislike_count[0].isdigit():
        dislike_count = ''

    return like_count, dislike_count


def parse_watch_page_video(
    video_id: str,
    response: dict,
    player_response: dict | None = None,
) -> WatchPageVideo:
    contents = _get_watch_result_contents(response)
    video_primary_info = _find_renderer(contents, 'videoPrimaryInfoRenderer')
    video_secondary_info = _find_renderer(contents, 'videoSecondaryInfoRenderer')

    owner_renderer = video_secondary_info.get('owner', {}).get('videoOwnerRenderer', {})
    channel_name, channel_id = get_channel_from_byline(owner_renderer.get('title'))
    owner_browse_endpoint = (
        owner_renderer.get('navigationEndpoint', {}).get('browseEndpoint', {})
    )
    if not channel_id:
        channel_id = owner_browse_endpoint.get('browseId', '')
    channel_handle = _channel_handle_from_browse_endpoint(owner_browse_endpoint)

    view_count = _parse_view_count(video_primary_info)
    like_count, dislike_count = _parse_like_dislike_counts(
        video_primary_info.get('videoActions', {})
    )
    published_date = get_text(video_primary_info.get('dateText'))
    comments_enabled, comments_count_text = _parse_comments_info(response)
    featured_music = _parse_featured_music(response)
    featured_socials = _parse_featured_socials(response)
    channel_is_verified, channel_is_creator = _parse_channel_badges(
        owner_renderer.get('badges', [])
    )
    channel_thumbnail_url = get_thumbnail_url(
        owner_renderer.get('thumbnail', {}).get('thumbnails', [])
    )
    subscriber_count = get_text(owner_renderer.get('subscriberCountText'))

    video_details = (player_response or {}).get('videoDetails', {})

    collaborators = _parse_collaborators(owner_renderer)
    if collaborators:
        # The uploader leads the list; prefer the player's channelId if it differs.
        uploader_id = video_details.get('channelId', '')
        collaborators.sort(key=lambda c: c['channel_id'] != uploader_id)
        primary = collaborators[0]
        channel_name = channel_name or primary['channel_name']
        channel_id = channel_id or primary['channel_id']
        channel_handle = channel_handle or primary['channel_handle']
        channel_thumbnail_url = channel_thumbnail_url or primary['channel_thumbnail_url']
        channel_is_verified = channel_is_verified or primary['channel_is_verified']
        subscriber_count = subscriber_count or primary['subscriber_count']
    # As the uploader wrote it. The page's own text shortens the URLs in it.
    description = (
        video_details.get('shortDescription', '')
        or video_secondary_info.get('attributedDescription', {}).get('content', '')
    )
    if not view_count:
        raw_view_count = video_details.get('viewCount', '')
        view_count = str(raw_view_count) if raw_view_count else ''

    length_seconds = int(video_details.get('lengthSeconds', 0) or 0)
    duration = format_duration(length_seconds) if length_seconds else ''

    return WatchPageVideo(
        video_id=video_id,
        url=links.video_url(video_id),
        title=get_text(video_primary_info.get('title')),
        description=description,
        channel_name=channel_name,
        channel_id=channel_id,
        channel_handle=channel_handle,
        channel_url=links.channel_url(channel_id),
        channel_thumbnail_url=channel_thumbnail_url,
        channel_is_verified=channel_is_verified,
        channel_is_creator=channel_is_creator,
        subscriber_count=subscriber_count,
        collaborators=collaborators,
        view_count=view_count,
        like_count=like_count,
        dislike_count=dislike_count,
        published_date=published_date,
        duration=duration,
        comments_enabled=comments_enabled,
        comments_count_text=comments_count_text,
        featured_music=featured_music,
        featured_socials=featured_socials,
        category_name=(
            (player_response or {}).get('microformat', {})
            .get('playerMicroformatRenderer', {})
            .get('category', '')
        ),
        tags=video_details.get('keywords', [])
    )


def get_watch_related_innertube(
    video_id: str,
    continuation_token: str | None = None,
) -> WatchPageRelated:
    """Fetch watch page suggestions from the innertube next API."""

    response = (
        client.next(video_id, continuation=continuation_token)
        if continuation_token
        else client.next(video_id)
    )
    debug_dump("watch", response, f"innertube_next_related_{video_id}")

    feed, token = parse_watch_related(response)

    return WatchPageRelated(
        video_id=video_id,
        related=feed,
        related_token=token,
    )


def get_watch_data_innertube(
    video_id: str,
) -> tuple[WatchPageData, WatchPageRelated, WatchPageComments]:
    """Fetch watch page data from the innertube next API."""
    player_response = client.player(video_id)
    debug_dump("watch", player_response, f"innertube_player_{video_id}")
    check_playability(video_id, player_response)

    response = client.next(video_id)
    debug_dump("watch", response, f"innertube_next_{video_id}")

    related, related_token = parse_watch_related(response)
    comments_enabled, _ = _parse_comments_info(response)
    comments: list[WatchPageComment] = []
    comments_token = ''
    if comments_enabled:
        comments, comments_token = _fetch_initial_comments(video_id, response)

    return (
        WatchPageData(
            video_id=video_id,
            video=parse_watch_page_video(video_id, response, player_response),
        ),
        WatchPageRelated(
            video_id=video_id,
            related=related,
            related_token=related_token,
        ),
        WatchPageComments(
            video_id=video_id,
            comments=comments,
            comments_token=comments_token,
        ),
    )


def get_watch_comments_innertube(
    video_id: str,
    continuation_token: str | None = None,
) -> WatchPageComments:
    """Fetch a page of comments from the innertube next API, the first one without a token."""

    if continuation_token:
        response = client.next(video_id, continuation=continuation_token)
        debug_dump("watch", response, f"innertube_next_comments_{video_id}")
        comments, comments_token = parse_watch_comments(response)
    else:
        # The video's own response only has the token for the first page, not the comments
        comments, comments_token = _fetch_initial_comments(video_id, client.next(video_id))

    return WatchPageComments(
        video_id=video_id,
        comments=comments,
        comments_token=comments_token,
    )


def get_watch_data(video_id: str, nocache: bool = False) -> WatchPageData:
    """Fetch the watched video's metadata, backed by the MongoDB video store."""

    rec = video_store.get(video_id)
    if (
        rec is not None
        and not nocache
        and video_store.is_fresh(rec)
        and rec.playability_status  # records cached before the check refetch once
    ):
        check_playability(video_id, {'playabilityStatus': {
            'status': rec.playability_status,
            'reason': rec.playability_reason or '',
        }})
        if rec.channel_thumbnail_url:  # only a full watch fetch sets this
            return WatchPageData(
                video_id=video_id,
                video=video_store.to_watch_video(rec),
                rydratings=get_ratings(video_id),
            )

    try:
        watch_data, related_data, comment_data = get_watch_data_innertube(video_id)
    except VideoUnavailableError as e:
        video_store.merge(
            video_id,
            {'playability_status': e.status, 'playability_reason': e.reason},
            source='player',
        )
        raise

    video_store.merge(
        video_id,
        {
            **video_store.from_watch_video(watch_data['video']),
            'playability_status': 'OK',
        },
        source='watch',
    )
    video_store.merge_many(related_data['related'], source='related')

    # Seed the related & comments feeds with the page-1 data that came back inside
    # the same `next` call, so the first paged read doesn't re-fetch.
    feed_store.seed(
        _related_feed_id(video_id),
        'related',
        feed_resolve.to_feed_entries(
            first_suggestions(video_id, watch_data['video'], related_data['related'])
        ),
        continuation_token=related_data.get('related_token') or None,
    )
    feed_store.seed(
        _comments_feed_id(video_id),
        'comments',
        [_comment_entry(c) for c in comment_data['comments']],
        continuation_token=comment_data.get('comments_token') or None,
    )

    watch_data['rydratings'] = get_ratings(video_id, nocache=nocache)
    return watch_data


def get_watch_related(
    video_id: str,
    page: int = 1,
) -> WatchPageRelated:
    """Return a page of related videos from the MongoDB feed store."""

    result = feed_store.get_page(
        _related_feed_id(video_id),
        'related',
        page,
        RELATED_PAGE_SIZE,
        _related_fetch_batch(video_id),
        ttl_minutes=config.store_ttl_minutes,
    )
    return WatchPageRelated(
        video_id=video_id,
        related=feed_resolve.resolve_feeditems(result.entries),
        related_token=result.continuation_token or '',
    )


def get_watch_comments(
    video_id: str,
    page: int = 1,
) -> WatchPageComments:
    """Return a page of comments from the MongoDB feed store."""

    result = feed_store.get_page(
        _comments_feed_id(video_id),
        'comments',
        page,
        COMMENTS_PAGE_SIZE,
        _comments_fetch_batch(video_id),
        ttl_minutes=config.store_ttl_minutes,
    )
    return WatchPageComments(
        video_id=video_id,
        comments=feed_resolve.resolve_comments(result.entries),
        comments_token=result.continuation_token or '',
    )
