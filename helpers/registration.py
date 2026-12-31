"""Registering accounts, and which YouTube channel each belongs to.

Nothing proves that a user owns the channel they name, so an admin decides: by naming the
channel in the invite, or by approving the user's choice later.
"""

from __future__ import annotations

import re
from datetime import timedelta
from urllib.parse import urlparse

from config import config
from logger import logger

from . import accounts, visitor
from .innertube.channel import get_channel_data, resolve_channel_handle
from .store import invites as invites_store
from .store import users as users_store

MODES = ('closed', 'invite', 'open')

# Registrations tried per address
ATTEMPT_WINDOW = timedelta(hours=1)
MAX_ATTEMPTS = 20

_CHANNEL_ID = re.compile(r'(?:^|/channel/)(UC[\w-]{22})(?:$|[/?#])', re.ASCII)
_HANDLE = re.compile(r'@?[^\s/@?#:]{2,100}')

CHANNEL_NOT_FOUND = "That channel couldn't be found on YouTube. Enter its URL, @handle or ID."
CHANNEL_TAKEN = 'Another account already has that channel. Ask the admin if it is yours.'


class RegistrationError(Exception):
    """Why an account couldn't be created, in words for its user."""


def mode() -> str:
    return config.registration if config.registration in MODES else 'closed'


def find_channel(text: str) -> dict | None:
    """The channel with this URL, handle or ID, as it is saved with an account."""

    text = text.strip()
    if match := _CHANNEL_ID.search(text):
        reference = match[1]
    elif _HANDLE.fullmatch(text) and not text.lower().startswith(('youtube.com', 'www.youtube.com')):
        reference = text
    else:
        url = text if '://' in text else f'https://{text}'
        try:
            host = (urlparse(url).hostname or '').lower()
        except ValueError:
            return None
        if host not in ('youtube.com', 'www.youtube.com', 'm.youtube.com'):
            return None
        reference = url.replace('://m.', '://www.', 1)
    try:
        channel_id = resolve_channel_handle(reference)
        channel = get_channel_data(channel_id)['channel']
    except Exception:
        logger.info('registration: no channel found for %r', text)
        return None
    if not channel.get('channel_name'):
        return None
    return {
        'id': channel_id,
        'name': channel['channel_name'],
        'handle': (channel.get('channel_handle') or '').lstrip('@'),
        'thumbnail_url': channel.get('thumbnail_url') or '',
    }


def usable_invite(code: str) -> dict | None:
    return invites_store.get_usable(code)


def register(username: str, password: str, channel: dict, code: str = '') -> dict:
    """Create an account. Raises ``RegistrationError``."""

    username = username.strip()
    if users_store.count_attempt(f'register:{visitor.client_address()}', ATTEMPT_WINDOW) > MAX_ATTEMPTS:
        raise RegistrationError('Too many attempts. Try again in an hour.')
    if error := accounts.username_error(username) or accounts.password_error(password):
        raise RegistrationError(error)
    user_id = users_store.user_key(username)
    if users_store.get(user_id):
        raise RegistrationError('That username is taken.')

    needs_invite = mode() != 'open'
    invite = usable_invite(code)
    if mode() == 'closed' or needs_invite and not invite:
        raise RegistrationError("That invite code doesn't work, or was used already.")
    fixed = (invite or {}).get('channel')
    if invite and not invites_store.use(code, user_id):
        raise RegistrationError('That invite code was used already.')

    user = None
    try:
        user = users_store.create(
            username, accounts.hash_password(password),
            channel=fixed or channel,
            channel_status='approved' if fixed else 'pending',
        )
    finally:
        if invite and not user:
            invites_store.give_back(code, user_id)
    if not user:
        raise RegistrationError('That username is taken.' if users_store.get(user_id) else CHANNEL_TAKEN)
    return user


def claim_channel(user: dict, channel: dict) -> bool:
    """Let a user without an approved channel name one. Whether it was free."""

    # An admin would only be approving themselves
    status = 'approved' if user.get('is_admin') else 'pending'
    return users_store.set_channel(user['_id'], channel, status)
