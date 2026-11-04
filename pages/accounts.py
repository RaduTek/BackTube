"""Fake ``/youtube/accounts`` endpoints for legacy YouTube mobile clients.

Old Android (2.x-4.x) and iOS YouTube apps insist on a device-registration /
login handshake before they will talk to the GData API. There is no real
account system here: these routes hand back a well-formed, accepted identity so
the apps proceed to ``/feeds/api/*``. Responses are plain ``key=value`` lines.
"""

import secrets
import string

from flask import Blueprint, Response

bp = Blueprint('accounts', __name__)

# Fixed value, base64 of the right shape for the Android client's startup
# decode (taken from yt2009, derived from the 2.3.4 APK's AES secret).
_DEVICE_KEY = 'ULxlVAAVMhZ2GeqZA/X1GgqEEIP1ibcd3S+42pkWfmk='
# Opaque token for the iOS "applelogin" steps; the client only echoes it back.
_APPLE_TOKEN = 'b4c7e1a9d2f84e6a9c3b5d7f01e2a468'
_DEVICE_ID_ALPHABET = string.ascii_lowercase + string.digits


def _text(body: str) -> Response:
    return Response(body, mimetype='text/plain')


@bp.route('/youtube/accounts/registerDevice', methods=['GET', 'POST'])
def register_device() -> Response:
    # GET is required too: first-run clients (and redirect setups) probe with it.
    device_id = ''.join(secrets.choice(_DEVICE_ID_ALPHABET) for _ in range(7))
    return _text(f'DeviceId={device_id}\nDeviceKey={_DEVICE_KEY}')


@bp.post('/youtube/accounts/applelogin1')
def apple_login_1() -> Response:
    return _text(f'r2={_APPLE_TOKEN}\nhmackr2={_APPLE_TOKEN}')


@bp.post('/youtube/accounts/applelogin2')
def apple_login_2() -> Response:
    return _text(f'Auth={_APPLE_TOKEN}')
