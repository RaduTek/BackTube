"""Integrated InnerTube (youtubei/v1) HTTP client.

Replaces the third-party ``innertube`` package. Only the transport lives here:
building the request context/headers, tracking visitor data and mapping API
errors. Response parsing stays in the sibling ``channel``/``search``/``watch``/
``playlist`` modules.

Two site profiles are provided: ``WEB_PROFILE`` (www.youtube.com) and
``MUSIC_PROFILE`` (WEB_REMIX, music.youtube.com).
"""

import threading
from dataclasses import dataclass
from http import HTTPStatus
from typing import Any

import requests

from config import config


DESKTOP_USER_AGENT = (
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
    '(KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36'
)


# --- errors -----------------------------------------------------------------

class InnerTubeError(Exception):
    """Base class for every InnerTube client failure."""


class RequestError(InnerTubeError):
    """The API answered with an ``error`` payload."""

    def __init__(self, code: int, message: str, status: str = ''):
        self.code = code
        self.message = message
        self.status = status
        super().__init__(str(self))

    def __str__(self) -> str:
        try:
            phrase = HTTPStatus(self.code).phrase
        except ValueError:
            phrase = self.status or 'Error'
        return f'{self.code} {phrase}: {self.message}'


class ResponseError(InnerTubeError):
    """Transport failure, timeout, or a response that is not usable JSON."""


# --- profiles ---------------------------------------------------------------

@dataclass(frozen=True, slots=True)
class ClientProfile:
    client_name: str
    client_id: int
    version_setting: str  # the setting that has the client's version
    host: str
    user_agent: str = DESKTOP_USER_AGENT
    hl: str = 'en'
    gl: str = 'US'
    api_key: str | None = None

    @property
    def client_version(self) -> str:
        return getattr(config, self.version_setting)

    @property
    def origin(self) -> str:
        return f'https://{self.host}'

    @property
    def base_url(self) -> str:
        return f'{self.origin}/youtubei/v1/'


WEB_PROFILE = ClientProfile(
    client_name='WEB',
    client_id=1,
    version_setting='innertube_web_version',
    host='www.youtube.com',
)

MUSIC_PROFILE = ClientProfile(
    client_name='WEB_REMIX',
    client_id=67,
    version_setting='innertube_music_version',
    host='music.youtube.com',
)


def _filter_none(values: dict[str, Any]) -> dict[str, Any]:
    return {key: value for key, value in values.items() if value is not None}


# --- clients ----------------------------------------------------------------

class InnerTubeClient:
    def __init__(self, profile: ClientProfile, timeout: float = 10):
        self.profile = profile
        self.timeout = timeout
        self._local = threading.local()
        self._visitor_lock = threading.Lock()
        self._visitor_data: str | None = None

    def __repr__(self) -> str:
        p = self.profile
        return f'{type(self).__name__}({p.client_name} {p.client_version} @ {p.host})'

    @property
    def visitor_data(self) -> str | None:
        with self._visitor_lock:
            return self._visitor_data

    def _session(self) -> requests.Session:
        session = getattr(self._local, 'session', None)
        if session is None:
            session = requests.Session()
            self._local.session = session
        return session

    def _context(self) -> dict[str, Any]:
        p = self.profile
        client_ctx: dict[str, Any] = {
            'clientName': p.client_name,
            'clientVersion': p.client_version,
            'hl': p.hl,
            'gl': p.gl,
        }
        if visitor := self.visitor_data:
            client_ctx['visitorData'] = visitor
        return {'client': client_ctx}

    def _headers(self) -> dict[str, str]:
        p = self.profile
        headers = {
            'User-Agent': p.user_agent,
            'Origin': p.origin,
            'Referer': f'{p.origin}/',
            'Content-Type': 'application/json',
            'Accept-Language': f'{p.hl}-{p.gl},{p.hl};q=0.9',
            'X-YouTube-Client-Name': str(p.client_id),
            'X-YouTube-Client-Version': p.client_version,
        }
        if visitor := self.visitor_data:
            headers['X-Goog-Visitor-Id'] = visitor
        return headers

    def call(
        self,
        endpoint: str,
        body: dict[str, Any] | None = None,
        params: dict[str, str] | None = None,
    ) -> dict:
        """POST ``body`` to ``/youtubei/v1/{endpoint}`` and return the JSON."""

        payload = dict(body or {})
        context = payload.setdefault('context', {})
        context.setdefault('client', {}).update(self._context()['client'])

        query = {'prettyPrint': 'false'}
        if self.profile.api_key:
            query['key'] = self.profile.api_key
        query.update(params or {})

        url = self.profile.base_url + endpoint.lstrip('/')
        try:
            response = self._session().post(
                url,
                params=query,
                json=payload,
                headers=self._headers(),
                timeout=self.timeout,
            )
        except requests.RequestException as exc:
            raise ResponseError(f'{endpoint}: {exc}') from exc

        content_type = response.headers.get('Content-Type', '')
        if not content_type.lower().startswith('application/json'):
            raise ResponseError(
                f'{endpoint}: expected JSON, got HTTP {response.status_code} '
                f'{content_type!r}'
            )

        try:
            data = response.json()
        except ValueError as exc:
            raise ResponseError(f'{endpoint}: invalid JSON response') from exc

        if not isinstance(data, dict):
            raise ResponseError(f'{endpoint}: unexpected JSON payload')

        if error := data.get('error'):
            raise RequestError(
                code=int(error.get('code', response.status_code)),
                message=error.get('message', ''),
                status=error.get('status', ''),
            )

        if response.status_code >= 400:
            raise RequestError(response.status_code, response.reason or '')

        response_context = data.pop('responseContext', None) or {}
        if visitor := response_context.get('visitorData'):
            with self._visitor_lock:
                self._visitor_data = visitor

        return data

    # Endpoint methods keep the signatures of the old ``innertube`` client so
    # the parser modules are unaffected.

    def browse(
        self,
        browse_id: str | None = None,
        *,
        params: str | None = None,
        continuation: str | None = None,
        form_data: dict[str, Any] | None = None,
    ) -> dict:
        return self.call('browse', _filter_none({
            'browseId': browse_id,
            'params': params,
            'continuation': continuation,
            'formData': form_data,
        }))

    def search(
        self,
        query: str | None = None,
        *,
        params: str | None = None,
        continuation: str | None = None,
    ) -> dict:
        return self.call('search', _filter_none({
            'query': query or '',
            'params': params,
            'continuation': continuation,
        }))

    def next(
        self,
        video_id: str | None = None,
        playlist_id: str | None = None,
        *,
        params: str | None = None,
        index: int | None = None,
        continuation: str | None = None,
    ) -> dict:
        return self.call('next', _filter_none({
            'videoId': video_id,
            'playlistId': playlist_id,
            'params': params,
            'playlistIndex': index,
            'continuation': continuation,
        }))

    def player(self, video_id: str) -> dict:
        return self.call('player', {'videoId': video_id})

    def resolve_url(self, url: str) -> dict:
        return self.call('navigation/resolve_url', {'url': url})

    def get_transcript(self, params: str) -> dict:
        return self.call('get_transcript', {'params': params})


class MusicClient(InnerTubeClient):
    """WEB_REMIX client for the music.youtube.com API."""

    def get_search_suggestions(self, input: str | None = None) -> dict:
        return self.call('music/get_search_suggestions', {'input': input or ''})

    def get_queue(
        self,
        *,
        video_ids: list[str] | None = None,
        playlist_id: str | None = None,
    ) -> dict:
        return self.call('music/get_queue', _filter_none({
            'videoIds': video_ids,
            'playlistId': playlist_id,
        }))
