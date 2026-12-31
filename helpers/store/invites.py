"""Invite codes for registering an account. Each works once.

``{_id: code, created_at, created_by, note, valid_until, channel, revoked, used_by, used_at}``.
Expired and used codes stay, so that admins can see who came with which. Like the users'
store, these functions let datastore errors through.
"""

from __future__ import annotations

import secrets
from datetime import datetime
from typing import Any

from pymongo import DESCENDING

from . import base as store_base
from .db import INVITES_COLLECTION, get_collection

# Without characters that look alike
_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'


def _new_code() -> str:
    return '-'.join(''.join(secrets.choice(_ALPHABET) for _ in range(4)) for _ in range(4))


def clean_code(code: str) -> str:
    return code.strip().upper()


def _usable(code: str) -> dict[str, Any]:
    return {
        '_id': clean_code(code),
        'revoked': False,
        'used_by': None,
        '$or': [{'valid_until': None}, {'valid_until': {'$gt': store_base.now()}}],
    }


def create(created_by: str, note: str = '', valid_until: datetime | None = None, channel: dict | None = None) -> str:
    code = _new_code()
    get_collection(INVITES_COLLECTION).insert_one({
        '_id': code,
        'created_at': store_base.now(),
        'created_by': created_by,
        'note': note,
        'valid_until': valid_until,
        'channel': channel,
        'revoked': False,
        'used_by': None,
        'used_at': None,
    })
    return code


def get_usable(code: str) -> dict | None:
    return get_collection(INVITES_COLLECTION).find_one(_usable(code)) if code else None


def use(code: str, user_id: str) -> bool:
    """Spend a code. Of several requests with the same one, only the first gets it."""

    result = get_collection(INVITES_COLLECTION).update_one(
        _usable(code), {'$set': {'used_by': user_id, 'used_at': store_base.now()}},
    )
    return result.modified_count > 0


def give_back(code: str, user_id: str) -> None:
    """Undo ``use``, if the account couldn't be created after all."""

    get_collection(INVITES_COLLECTION).update_one(
        {'_id': clean_code(code), 'used_by': user_id}, {'$set': {'used_by': None, 'used_at': None}},
    )


def revoke(code: str) -> bool:
    result = get_collection(INVITES_COLLECTION).update_one(
        {'_id': code, 'used_by': None}, {'$set': {'revoked': True}},
    )
    return result.matched_count > 0


def list_all() -> list[dict]:
    """All codes, the newest first, each with its ``state``."""

    now = store_base.now()
    invites = list(get_collection(INVITES_COLLECTION).find().sort('created_at', DESCENDING))
    for invite in invites:
        until = invite.get('valid_until')
        if until and until.tzinfo is None:
            until = until.replace(tzinfo=now.tzinfo)
        invite['state'] = (
            'used' if invite.get('used_by') else 'revoked' if invite.get('revoked')
            else 'expired' if until and until <= now else 'unused'
        )
    return invites
