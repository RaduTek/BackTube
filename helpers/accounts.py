"""Accounts of this server: passwords, sessions, and who made the current request.

The browser keeps a random session token in an HttpOnly cookie, and the database only its
hash. Create the first admin with ``python -m helpers.accounts create-admin <username>``.
"""

from __future__ import annotations

import argparse
import getpass
import hashlib
import hmac
import re
import secrets
import sys
from datetime import timedelta
from functools import lru_cache

from flask import abort, g, request
from werkzeug.security import check_password_hash, generate_password_hash

from logger import logger

from . import visitor
from .flags import COOKIE_PREFIX
from .store import users as users_store

SESSION_COOKIE = COOKIE_PREFIX + 'session'
SESSION_LIFETIME = timedelta(days=90)

USERNAME = re.compile(r'[A-Za-z0-9][A-Za-z0-9._-]{2,29}')
USERNAME_RULES = 'Usernames have 3 to 30 letters, digits, dots, dashes or underscores, and start with a letter or digit.'
MIN_PASSWORD, MAX_PASSWORD = 8, 200
PASSWORD_RULES = f'Passwords have at least {MIN_PASSWORD} characters.'

# Logins allowed per window. An address can be made up behind some proxies, so a username
# has a limit for all addresses too. It is higher, as anyone can use it up.
ATTEMPT_WINDOW = timedelta(minutes=15)
MAX_PER_USER_AND_ADDRESS = 8
MAX_PER_ADDRESS = 40
MAX_PER_USER = 100


class TooManyAttempts(Exception):
    pass


def username_error(username: str) -> str:
    return '' if USERNAME.fullmatch(username) else USERNAME_RULES


def password_error(password: str) -> str:
    if len(password) < MIN_PASSWORD:
        return PASSWORD_RULES
    return f'Passwords have at most {MAX_PASSWORD} characters.' if len(password) > MAX_PASSWORD else ''


def hash_password(password: str) -> str:
    return generate_password_hash(password)


@lru_cache(maxsize=1)
def _unknown_user_hash() -> str:
    """Checked for usernames that don't exist, so that they take as long as others."""

    return hash_password(secrets.token_urlsafe(16))


# --- signing in and out ---------------------------------------------------------------

def check_login(username: str, password: str) -> dict | None:
    """The user with this name and password, or ``None``."""

    if not USERNAME.fullmatch(username) or len(password) > MAX_PASSWORD:
        return None
    name, address = users_store.user_key(username), visitor.client_address()
    limits = {
        f'both:{name}\n{address}': MAX_PER_USER_AND_ADDRESS,
        f'address:{address}': MAX_PER_ADDRESS,
        f'user:{name}': MAX_PER_USER,
    }
    # Counted first, so that logins sent at the same time can't get past the limits
    for key, limit in limits.items():
        if users_store.count_attempt(key, ATTEMPT_WINDOW) > limit:
            raise TooManyAttempts

    user = users_store.get(username)
    is_right = check_password_hash(user['password_hash'] if user else _unknown_user_hash(), password)
    if not user or not is_right or user.get('disabled'):
        return None
    for key in limits:
        if not key.startswith('address:'):  # or one's own account would reset it
            users_store.clear_attempts(key)
    return user


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _session_token() -> str:
    return request.cookies.get(SESSION_COOKIE, '')


def sign_in(response, user: dict) -> None:
    """Start a session in this browser. Always with a new token."""

    if old := _session_token():
        users_store.delete_session(_hash_token(old))
    token = secrets.token_urlsafe(32)
    users_store.add_session(_hash_token(token), user['_id'], SESSION_LIFETIME)
    users_store.update(user['_id'], {'last_login_at': users_store.store_base.now()})
    response.set_cookie(
        SESSION_COOKIE, token,
        max_age=int(SESSION_LIFETIME.total_seconds()), path='/',
        samesite='Lax', httponly=True, secure=request.is_secure,
    )


def sign_out(response) -> None:
    if token := _session_token():
        users_store.delete_session(_hash_token(token))
    response.delete_cookie(SESSION_COOKIE, path='/', samesite='Lax', httponly=True)


def sign_out_everywhere(user_id: str, keep_this_session: bool = False) -> None:
    users_store.delete_sessions(user_id, _hash_token(_session_token()) if keep_this_session else '')


# --- the current user -----------------------------------------------------------------

def current_user() -> dict | None:
    """The user who made this request. Nobody is signed in while the database is down."""

    if 'user' not in g:
        g.user = None
        if token := _session_token():
            try:
                user = users_store.session_user(_hash_token(token))
                g.user = user if user and not user.get('disabled') else None
            except Exception:
                logger.exception('accounts: could not look up the session')
    return g.user


def is_admin() -> bool:
    user = current_user()
    return bool(user and user.get('is_admin'))


def channel_of(user: dict | None) -> dict | None:
    """The channel a user appears as, once an admin approved it."""

    return user.get('channel') if user and user.get('channel_status') == 'approved' else None


def display_name(user: dict) -> str:
    return (channel_of(user) or {}).get('name') or user['username']


def account_picture() -> str:
    """The signed-in user's picture for the mastheads: their channel's, or '' without one."""

    return (channel_of(current_user()) or {}).get('thumbnail_url') or ''


def own_channel() -> dict | None:
    """The signed-in user's approved channel."""

    return channel_of(current_user())


def account_menu() -> list[tuple[str, str]]:
    """The links of the signed-in user's menu, in the mastheads of all layouts."""

    links = [
        ('/my_subscriptions', 'Subscriptions'),
        ('/my_history', 'History'),
        ('/my_playlists', 'Playlists'),
        ('/backtube/account', 'Account'),
        ('/backtube', 'BackTube Settings'),
    ]
    if is_admin():
        links.append(('/backtube/admin', 'Admin Dashboard'))
    return links


def sign_out_url() -> str:
    return '/logout?token=' + csrf_token('logout')


# --- forms ----------------------------------------------------------------------------

CSRF_FIELD = 'csrf_token'


def csrf_token(purpose: str = 'form') -> str:
    """Proof that a form came from this site's pages: other sites can't read the cookies it
    is made from. For visitors who aren't signed in, that is their visitor ID."""

    secret = _session_token() if current_user() else visitor.visitor_id()
    if not secret:
        return ''
    return hmac.new(secret.encode(), f'csrf\n{purpose}'.encode(), hashlib.sha256).hexdigest()


def is_csrf_token(token: str, purpose: str = 'form') -> bool:
    expected = csrf_token(purpose)
    return bool(expected) and hmac.compare_digest(token.encode(), expected.encode())


def check_csrf() -> None:
    """Refuse a form that another site sent."""

    if not is_csrf_token(request.form.get(CSRF_FIELD, '')):
        abort(400, 'This form has expired. Go back, reload the page and try again.')


# --- command line ---------------------------------------------------------------------

def _read_password() -> str:
    if not sys.stdin.isatty():
        return sys.stdin.readline().rstrip('\r\n')
    password = getpass.getpass('Password: ')
    if getpass.getpass('Repeat password: ') != password:
        raise SystemExit("The passwords don't match.")
    return password


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description='Manage the accounts of this BackTube server.')
    commands = parser.add_subparsers(dest='command', required=True)
    for name, text in (
        ('create-admin', 'add an account that can open the admin dashboard'),
        ('set-password', 'change the password of an account, and sign it out everywhere'),
    ):
        command = commands.add_parser(name, help=text, description=f'{text[0].upper()}{text[1:]}. '
                                      'Asks for the password, or reads it from a pipe.')
        command.add_argument('username')
    args = parser.parse_args(argv)

    if error := username_error(args.username):
        raise SystemExit(error)
    if args.command == 'set-password' and not users_store.get(args.username):
        raise SystemExit(f'There is no account named {args.username}.')
    password = _read_password()
    if error := password_error(password):
        raise SystemExit(error)

    if args.command == 'create-admin':
        if not users_store.create(args.username, hash_password(password), is_admin=True):
            raise SystemExit(f'There is already an account named {args.username}.')
        print(f'Created the admin account {args.username}.')
    else:
        user_id = users_store.user_key(args.username)
        users_store.update(user_id, {'password_hash': hash_password(password)})
        users_store.delete_sessions(user_id)
        print(f'Changed the password of {args.username}.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
