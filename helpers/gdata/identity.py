"""Canonical GData channel-identity resolution.

Legacy clients expect three *separate* notions of channel identity, and the old
code conflated them with fallback chains like
``handle = channel_handle or channel_id or channel_name`` -- which let a bare
``UC...`` id (or a display name) leak into the username/name slots. This module
is the single source of truth that keeps them apart:

- ``channel_id``     (``UC...``)   -> ``yt:userId`` / ``yt:channelId`` / ``yt:uploaderId`` only.
- ``channel_handle`` (``@handle``) -> preferred URL path segment and username text.
- ``channel_name``   (display)     -> ``displayName`` / ``media:credit`` / titles.

Derived slots:

- ``user_ref``  -- the ``/feeds/api/users/{user_ref}`` path segment: the handle
  when known, else the ``UC...`` id (the resolver accepts both). Never a name.
- ``username``  -- the ``<author><name>`` / ``<yt:username>`` *text*: the handle
  when known, else the display name. **Never** the ``UC...`` id.
"""

from typing import TypedDict


class GDataIdentity(TypedDict):
    channel_id: str
    channel_handle: str
    channel_name: str
    user_ref: str
    username: str


def _clean_handle(handle: str) -> str:
    return (handle or '').strip().lstrip('@')


def gdata_identity(
    *,
    channel_id: str = '',
    channel_handle: str = '',
    channel_name: str = '',
) -> GDataIdentity:
    """Build the canonical identity dict spliced onto every GData entity."""

    channel_id = (channel_id or '').strip()
    channel_handle = _clean_handle(channel_handle)
    channel_name = (channel_name or '').strip()
    return {
        'channel_id': channel_id,
        'channel_handle': channel_handle,
        'channel_name': channel_name,
        'user_ref': channel_handle or channel_id,
        'username': channel_handle or channel_name,
    }
