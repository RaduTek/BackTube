"""Shared primitives for the MongoDB metadata stores.

All metadata stores (videos, channels, ...) use the same progressive-enrichment
upsert: only non-empty fields are ``$set`` (so a sparse source never clobbers a
richer value), a per-source timestamp and ``updated_at`` are recorded, a long
storage-horizon ``expires_at`` is refreshed, and ``created_at`` is set once on
insert. Everything here is pure/stateless so each store just supplies its
collection, id field, and adapters.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Mapping

# Long storage horizon for the TTL index -- NOT the per-read freshness window.
RETENTION = timedelta(days=30)


def now() -> datetime:
    return datetime.now(timezone.utc)


def prune(data: Mapping[str, Any]) -> dict[str, Any]:
    """Drop keys whose values carry no information (None / '' / [] / {})."""

    pruned: dict[str, Any] = {}
    for key, value in data.items():
        if value is None or value == '' or value == [] or value == {}:
            continue
        pruned[key] = value
    return pruned


def build_update(
    partial: Mapping[str, Any],
    source: str,
    at: datetime,
    retention: timedelta = RETENTION,
) -> dict[str, Any]:
    """Build the ``update_one``/``UpdateOne`` document for a progressive upsert."""

    fields = prune(partial)
    fields['updated_at'] = at
    fields[f'sources.{source}'] = at
    fields['expires_at'] = at + retention
    return {
        '$set': fields,
        '$setOnInsert': {'created_at': at},
    }


def is_fresh(updated_at: datetime | None, ttl_minutes: int) -> bool:
    """Whether ``updated_at`` is within ``ttl_minutes`` of now (tz-safe)."""

    if updated_at is None:
        return False
    updated = updated_at
    if updated.tzinfo is None:
        updated = updated.replace(tzinfo=timezone.utc)
    return now() - updated <= timedelta(minutes=ttl_minutes)
