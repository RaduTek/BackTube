"""The admin dashboard, ``/backtube/admin``: settings, users and the videos in the cache."""

import secrets
from urllib.parse import urlencode

from flask import Blueprint, abort, redirect, render_template, request

from helpers import accounts, settings
from helpers.pager import create_pager_props
from helpers.player import AUDIO_QUALITY_ORDER, QUALITY_TAGS, _media_abs_path
from helpers.store import users as users_store
from helpers.store import views as views_store
from logger import logger

from .backtube import file_size

bp = Blueprint('admin', __name__, url_prefix='/admin')

PER_PAGE = 30

SORT_LABELS = {
    'recent': 'Recently downloaded',
    'views': 'Most viewed',
    'title': 'Title',
}

# The dashboard's tabs
TABS = [
    ('/backtube/admin', 'Settings'),
    ('/backtube/admin/users', 'Users'),
    ('/backtube/admin/videos', 'Cached videos'),
]

_QUALITY_ORDER = QUALITY_TAGS + AUDIO_QUALITY_ORDER


@bp.before_request
def _admins_only():
    """To everyone else, the dashboard doesn't exist."""

    if not accounts.is_admin():
        abort(404)
    if request.method == 'POST':
        accounts.check_csrf()


@bp.after_request
def _keep_private(response):
    response.headers['Cache-Control'] = 'no-store'
    return response


@bp.context_processor
def _tabs_context():
    return {'admin_tabs': TABS, 'admin_tab': request.path.rstrip('/')}


# --- settings -------------------------------------------------------------------------

@bp.get('/', strict_slashes=False)
def settings_page():
    return _settings_page(note=request.args.get('note', ''))


def _settings_page(errors: dict[str, str] | None = None, entered: dict[str, str] | None = None, note: str = ''):
    return render_template(
        'backtube/admin/settings.html.j2',
        groups=settings.GROUPS,
        state=settings.state(),
        errors=errors or {},
        entered=entered or {},
        note=note,
    )


@bp.post('/', strict_slashes=False)
def save_settings():
    group = settings.group(request.form.get('group', ''))
    if group is None:
        abort(400)
    back = f'/backtube/admin?note=%s#bt-{group.key}'
    try:
        for setting in group.settings:
            if f'reset:{setting.name}' in request.form:
                settings.reset(setting.name)
                return redirect(back % 'reset', code=303)

        # Browsers don't send unchecked checkboxes
        entered = {setting.name: request.form.get(setting.name, '') for setting in group.settings}
        errors = settings.save(entered, accounts.current_user()['_id'])
    except Exception:
        logger.exception('saving settings failed')
        return _settings_page(note='failed'), 503
    if errors:
        return _settings_page(errors, entered), 400
    return redirect(back % 'saved', code=303)


# --- users ----------------------------------------------------------------------------

def _users_page(note: str = '', new_password: tuple[str, str] | None = None):
    return render_template(
        'backtube/admin/users.html.j2',
        users=users_store.list_all(),
        note=note,
        new_password=new_password,
    )


@bp.get('/users')
def users_page():
    return _users_page()


@bp.post('/users')
def change_user():
    user = users_store.get(request.form.get('user', ''))
    if not user:
        abort(404, 'There is no such user.')
    action = request.form.get('action', '')
    user_id, name = user['_id'], user['username']

    if action == 'reset_password':
        password = secrets.token_urlsafe(9)
        users_store.update(user_id, {'password_hash': accounts.hash_password(password)})
        accounts.sign_out_everywhere(user_id, keep_this_session=True)
        return _users_page(new_password=(name, password))
    if action == 'disable':
        if user_id == accounts.current_user()['_id']:
            return _users_page("You can't disable your own account."), 400
        users_store.update(user_id, {'disabled': True})
        accounts.sign_out_everywhere(user_id)
        return _users_page(f'{name} can no longer sign in.')
    if action == 'enable':
        users_store.update(user_id, {'disabled': False})
        return _users_page(f'{name} can sign in again.')
    abort(400)


# --- cached videos --------------------------------------------------------------------

def _saved_qualities(row: dict) -> list[dict]:
    """The row's saved files, best quality first, each with its size on disk."""

    saved = row.get('saved') or {}
    entries = []
    for quality, entry in saved.items():
        file_name = (entry or {}).get('file')
        if quality.startswith('track_'):  # an audio stream, listed as the quality it plays as
            quality = entry.get('quality')
            if not quality or quality in saved:
                continue
        entries.append({
            'quality': quality,
            'type': (entry or {}).get('type', ''),
            'size': file_size(_media_abs_path(row['video_id'], file_name)) if file_name else None,
        })
    entries.sort(key=lambda e: _QUALITY_ORDER.index(e['quality']) if e['quality'] in _QUALITY_ORDER else 99)
    return entries


@bp.get("/videos")
def videos_page():
    query = request.args.get('q', '').strip()
    sort = request.args.get('sort', 'recent')
    if sort not in views_store.SORTS:
        sort = 'recent'
    try:
        page = max(1, int(request.args.get('page', 1)))
    except ValueError:
        page = 1

    rows, total = views_store.list_cached(query, sort, page, PER_PAGE)
    for row in rows:
        row['qualities'] = _saved_qualities(row)

    def page_url(number: int) -> str:
        params = {key: value for key, value in (('q', query), ('sort', sort)) if value}
        params['page'] = number
        return f'/backtube/admin/videos?{urlencode(params)}'

    total_pages = max(1, -(-total // PER_PAGE))
    return render_template(
        'backtube/admin/videos.html.j2',
        query=query,
        sort=sort,
        sort_labels=SORT_LABELS,
        videos=rows,
        total=total,
        pager=create_pager_props(min(page, total_pages), total_pages, page_url),
    )
