"""The settings changed on the admin dashboard, one doc each. See ``helpers/settings.py``."""

from __future__ import annotations

from typing import Any

from . import base as store_base
from .db import SETTINGS_COLLECTION, get_collection


def load() -> dict[str, Any]:
    return {doc['_id']: doc.get('value') for doc in get_collection(SETTINGS_COLLECTION).find()}


def save(values: dict[str, Any], user_id: str) -> None:
    now = store_base.now()
    for name, value in values.items():
        get_collection(SETTINGS_COLLECTION).update_one(
            {'_id': name},
            {'$set': {'value': value, 'updated_at': now, 'updated_by': user_id}},
            upsert=True,
        )


def delete(name: str) -> None:
    get_collection(SETTINGS_COLLECTION).delete_one({'_id': name})
