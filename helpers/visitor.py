"""A random ID for each visitor, kept in a cookie from their first page on."""

from __future__ import annotations

import re
import secrets

from flask import g, request

from .flags import COOKIE_MAX_AGE, COOKIE_PREFIX

VISITOR_COOKIE = COOKIE_PREFIX + 'visitor'
_VISITOR_ID = re.compile(r'[A-Za-z0-9_-]{16,64}')


def identify() -> None:
    """Give a visitor without an ID one, which this request already uses."""

    if not _cookie_id():
        g.new_visitor_id = secrets.token_urlsafe(16)


def save(response):
    """Save an ID from ``identify`` in the browser."""

    if new_id := g.get('new_visitor_id'):
        response.set_cookie(
            VISITOR_COOKIE, new_id,
            max_age=COOKIE_MAX_AGE, path='/', samesite='Lax', httponly=True,
        )
    return response


def _cookie_id() -> str:
    value = request.cookies.get(VISITOR_COOKIE, '')
    return value if _VISITOR_ID.fullmatch(value) else ''


def visitor_id() -> str:
    """This request's visitor, or '' for a client that has no ID, such as an API app."""

    return g.get('new_visitor_id') or _cookie_id()


def client_address() -> str:
    return request.access_route[0] if request.access_route else (request.remote_addr or '')
