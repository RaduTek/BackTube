"""Accounts, their sessions, and counts of failed logins.

A user's ``_id`` is their username in lowercase, so that no two differ only by case::

    {_id, username, password_hash, is_admin, disabled, created_at, last_login_at,
     channel: {id, name, handle, thumbnail_url}, channel_status: 'approved' | 'pending' | 'rejected'}

Sessions are stored by the hash of their token. Unlike the caches' stores, these functions
let datastore errors through: whoever asks has to decide what a failure means.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from pymongo import ASCENDING, ReturnDocument
from pymongo.errors import DuplicateKeyError

from . import base as store_base
from .db import LOGIN_ATTEMPTS_COLLECTION, SESSIONS_COLLECTION, USERS_COLLECTION, get_collection


def user_key(username: str) -> str:
    return username.strip().lower()


# --- users ----------------------------------------------------------------------------

def create(username: str, password_hash: str, is_admin: bool = False, **fields: Any) -> dict | None:
    """Add a user. ``None`` if the username, or the channel in ``fields``, is taken."""

    user = {
        '_id': user_key(username),
        'username': username.strip(),
        'password_hash': password_hash,
        'is_admin': is_admin,
        'disabled': False,
        'created_at': store_base.now(),
        **fields,
    }
    try:
        get_collection(USERS_COLLECTION).insert_one(user)
    except DuplicateKeyError:
        return None
    return user


def get(user_id: str) -> dict | None:
    return get_collection(USERS_COLLECTION).find_one({'_id': user_key(user_id)})


def with_channel(channel_id: str) -> dict | None:
    return get_collection(USERS_COLLECTION).find_one({'channel.id': channel_id})


def list_all() -> list[dict]:
    return list(get_collection(USERS_COLLECTION).find().sort('_id', ASCENDING))


def update(user_id: str, changes: dict[str, Any]) -> bool:
    """Set fields of a user. Whether there is such a user."""

    return get_collection(USERS_COLLECTION).update_one({'_id': user_id}, {'$set': changes}).matched_count > 0



def set_channel(user_id: str, channel: dict, status: str) -> bool:
    """Give a user a channel. ``False`` if another user has it."""

    try:
        return update(user_id, {'channel': channel, 'channel_status': status})
    except DuplicateKeyError:
        return False


def approve_channel(user_id: str, channel_id: str) -> bool:
    """Approve the channel that an admin saw, unless the user named another one meanwhile."""

    result = get_collection(USERS_COLLECTION).update_one(
        {'_id': user_id, 'channel.id': channel_id}, {'$set': {'channel_status': 'approved'}},
    )
    return result.matched_count > 0


def remove_channel(user_id: str, status: str = '') -> None:
    get_collection(USERS_COLLECTION).update_one(
        {'_id': user_id}, {'$unset': {'channel': ''}, '$set': {'channel_status': status}},
    )


# --- sessions -------------------------------------------------------------------------

def add_session(token_hash: str, user_id: str, lifetime: timedelta) -> None:
    now = store_base.now()
    get_collection(SESSIONS_COLLECTION).insert_one({
        '_id': token_hash,
        'user_id': user_id,
        'created_at': now,
        'expires_at': now + lifetime,
    })


def session_user(token_hash: str) -> dict | None:
    """The user of a session that hasn't expired."""

    session = get_collection(SESSIONS_COLLECTION).find_one({
        '_id': token_hash,
        'expires_at': {'$gt': store_base.now()},
    })
    return get(session['user_id']) if session else None


def delete_session(token_hash: str) -> None:
    get_collection(SESSIONS_COLLECTION).delete_one({'_id': token_hash})


def delete_sessions(user_id: str, keep: str = '') -> None:
    """Sign a user out everywhere, except in the session ``keep``."""

    get_collection(SESSIONS_COLLECTION).delete_many({'user_id': user_id, '_id': {'$ne': keep}})


# --- login attempts -------------------------------------------------------------------

def count_attempt(key: str, window: timedelta, now: datetime | None = None) -> int:
    """Count one login attempt, and return how many ``key`` has made in this window."""

    now = now or store_base.now()
    number = int(now.timestamp() // window.total_seconds())
    doc = get_collection(LOGIN_ATTEMPTS_COLLECTION).find_one_and_update(
        {'_id': f'{number}:{key}'},
        {'$inc': {'count': 1}, '$set': {'key': key, 'expires_at': now + window}},
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    return doc['count']


def clear_attempts(key: str) -> None:
    get_collection(LOGIN_ATTEMPTS_COLLECTION).delete_many({'key': key})
