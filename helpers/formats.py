import re
from datetime import datetime

from markupsafe import Markup, escape

from . import links

_URL = re.compile(r'https?://[^\s<>"]+|(?<![\w./@-])www\.[^\s<>"]+', re.IGNORECASE)

def format_string_limit_words(string: str, limit: int = 10) -> str:
    """
    Limit the number of words in a string to the specified limit.
    If the string has more words than the limit, it will be truncated and "..." will be added at the end.
    """
    words = string.split()
    if len(words) > limit:
        return ' '.join(words[:limit]) + '...'
    return string


def format_string_multiline(string: str) -> str:
    return string.replace("\n", "<br>")


def _split_url_end(url: str) -> tuple[str, str]:
    """Split off the punctuation after a URL, such as the end of "(see http://example.com/)."."""

    end = len(url)
    while end:
        char = url[end - 1]
        if char in '.,;:!?\'*”’»…。、' or any(
            char == closing and url.count(closing, 0, end) > url.count(opening, 0, end)
            for opening, closing in ('()', '[]', '{}')
        ):
            end -= 1
        else:
            break
    return url[:end], url[end:]


def format_description(text: str | None) -> Markup:
    """
    Format a description as HTML: its URLs become links and its line breaks are kept.
    Links to YouTube's videos, playlists and channels open on this server.
    """
    text = text or ''
    parts = []
    position = 0
    for match in _URL.finditer(text):
        url, rest = _split_url_end(match.group())
        parts.append(escape(text[position:match.start()]))
        position = match.end()
        href = url if url.lower().startswith('http') else f'http://{url}'
        if local := links.local_url(href):
            parts.append(Markup('<a href="{}">{}</a>').format(local, url))
        else:
            parts.append(Markup('<a href="{}" target="_blank" rel="nofollow noopener">{}</a>').format(href, url))
        parts.append(escape(rest))
    parts.append(escape(text[position:]))
    return Markup('').join(parts).replace('\n', Markup('<br>'))


def format_number(number: int):
    return f"{number:,d}"


def format_view_count(view_count: int) -> str:
    """
    Format the view count to a more readable format.
    For example, 1500 becomes "1.5K", 2000000 becomes "2M", etc.
    """
    for threshold, suffix in (
        (1_000_000_000, 'B'),
        (1_000_000, 'M'),
        (1_000, 'K'),
    ):
        if abs(view_count) >= threshold:
            number = f'{view_count / threshold:.1f}'.rstrip('0').rstrip('.')
            return f'{number}{suffix}'
    return str(view_count)


def format_relative_date(
    value: datetime | str,
    now: datetime | None = None,
) -> str:
    if isinstance(value, str):
        try:
            value = datetime.fromisoformat(value)
        except ValueError:
            return ''

    if now is None:
        now = (
            datetime.now(value.tzinfo)
            if value.tzinfo
            else datetime.now()
        )

    seconds = max(0, int((now - value).total_seconds()))
    units = (
        ('year', 365 * 24 * 60 * 60),
        ('month', 30 * 24 * 60 * 60),
        ('week', 7 * 24 * 60 * 60),
        ('day', 24 * 60 * 60),
        ('hour', 60 * 60),
        ('minute', 60),
        ('second', 1),
    )
    for name, unit_seconds in units:
        amount = seconds // unit_seconds
        if amount:
            suffix = '' if amount == 1 else 's'
            return f'{amount} {name}{suffix} ago'
    return 'just now'


def format_duration(duration):
    """
    Format the duration in seconds to a more readable format.
    For example, 3600 becomes "1:00:00", 90 becomes "1:30", etc.
    """
    hours, remainder = divmod(duration, 3600)
    minutes, seconds = divmod(remainder, 60)
    if hours > 0:
        return f"{hours}:{minutes:02}:{seconds:02}"
    else:
        return f"{minutes}:{seconds:02}"


def format_remove_prefix(string: str, prefix_index: int = 1) -> str:
    """
    Remove the prefix from a string based on the given index.
    For example, if the string is "Hello World" and the prefix_index is 1,
    it will return "World".
    """
    return ' '.join(string.split(' ')[prefix_index:])


def format_remove_suffix(string: str, suffix_index: int = 1) -> str:
    """
    Remove the suffix from a string based on the given index.
    For example, if the string is "Hello World" and the suffix_index is 1,
    it will return "Hello".
    """
    return ' '.join(string.split(' ')[:-suffix_index])


def get_domain(url: str) -> str:
    """
    Extract the domain from a given URL.
    For example, if the URL is "https://www.example.com/path", it will return "example.com".
    """
    from urllib.parse import urlparse

    parsed_url = urlparse(url)
    domain = parsed_url.netloc
    # Remove 'www.' prefix if present
    if domain.startswith('www.'):
        domain = domain[4:]
    return domain


def get_all_formatters():
    """
    Return a dictionary of all available formatters.
    """

    return {
        'format_string_limit_words': format_string_limit_words,
        'format_string_multiline': format_string_multiline,
        'format_description': format_description,
        'format_view_count': format_view_count,
        'format_relative_date': format_relative_date,
        'format_duration': format_duration,
        'format_number': format_number,
        'format_remove_prefix': format_remove_prefix,
        'format_remove_suffix': format_remove_suffix,
        'get_domain': get_domain,
        'video_thumbnail_url': links.video_thumbnail_url,
        'profile_image_url': links.profile_image_url,
        'http_url': links.http_url,
    }