"""The admin dashboard and its settings, on an in-memory database."""

import re
from datetime import timedelta

import pytest

from app import app
from config import EDITABLE, Config, config
from helpers import accounts, settings
from helpers.innertube.api import WEB_PROFILE
from helpers.store import maintenance
from helpers.store import users as users_store

PAGES = ['/backtube/admin', '/backtube/admin/', '/backtube/admin/users',
         '/backtube/admin/invites', '/backtube/admin/videos']


def client_of(username, **fields):
    """A browser that a new user is signed in with."""

    user = users_store.create(username, accounts.hash_password('password'), **fields)
    client = app.test_client()
    with app.test_request_context():
        response = app.make_response('')
        accounts.sign_in(response, user)
    client.set_cookie('backtube_session', response.headers['Set-Cookie'].split('=', 1)[1].split(';')[0])
    return client


@pytest.fixture
def admin(database):
    return client_of('admin', is_admin=True)


def post(client, url, **data):
    token = re.search(r'name="csrf_token" value="(\w+)"', client.get(url).get_data(as_text=True))[1]
    return client.post(url, data={'csrf_token': token, **data})


@pytest.mark.parametrize('url', PAGES)
def test_only_admins_find_the_dashboard(admin, monkeypatch, url):
    monkeypatch.setattr('pages.admin.views_store.list_cached', lambda *args: ([], 0))
    assert admin.get(url).status_code == 200
    assert admin.get(url).headers['Cache-Control'] == 'no-store'
    for client in (app.test_client(), client_of('someone')):
        assert client.get(url).status_code == 404
        assert client.post(url, data={'action': 'disable', 'user': 'admin'}).status_code in (404, 405)
        assert '/backtube/admin' not in client.get('/backtube').get_data(as_text=True)
    assert 'href="/backtube/admin"' in admin.get('/backtube').get_data(as_text=True)


def test_cached_videos_are_no_longer_public():
    client = app.test_client()
    assert client.get('/backtube/videos').status_code == 404
    assert 'Cached videos' not in client.get('/backtube').get_data(as_text=True)


def test_every_editable_setting_is_on_the_dashboard(admin):
    assert set(settings.SETTINGS) == EDITABLE
    html = admin.get('/backtube/admin').get_data(as_text=True)
    for name, setting in settings.SETTINGS.items():
        assert f'name="{name}"' in html
        assert setting.is_valid(getattr(Config(), name)), name
        assert type(setting.parse('1' if setting.kind in (int, float) else '')) is setting.kind \
            if not (setting.choices or setting.pattern) else True


def test_saved_values_win_until_they_are_reset(admin, database):
    default = config.media_retention_days
    fields = {name: str(config.unsaved(name)) for name in (s.name for s in settings.group('cache').settings)}
    fields |= {'enable_proxy': 'true', 'media_retention_days': '7.5'}
    assert post(admin, '/backtube/admin', group='cache', **fields).status_code == 303
    assert config.media_retention_days == 7.5
    assert config.unsaved('media_retention_days') == default
    # Only what changed is saved, and by whom
    assert [(doc['_id'], doc['updated_by']) for doc in database['settings'].find()] == [('media_retention_days', 'admin')]

    post(admin, '/backtube/admin', group='cache', **{'reset:media_retention_days': 'Reset'})
    assert config.media_retention_days == default


def test_unchecked_boxes_turn_settings_off(admin):
    assert config.recommendations is True
    post(admin, '/backtube/admin', group='recommendations')
    assert config.recommendations is False


@pytest.mark.parametrize('name, text', [
    ('store_ttl_minutes', '1.5'), ('store_ttl_minutes', '-1'), ('media_retention_days', 'nan'),
    ('media_retention_days', 'inf'), ('cleanup_grace_hours', '0'), ('layout', '2005'), ('player', ''),
    ('innertube_web_version', '1.2\r\nX: y'), ('frontpage_playlist', '<b>'),
])
def test_wrong_values_are_not_saved(admin, database, name, text):
    group = next(group for group in settings.GROUPS if any(s.name == name for s in group.settings))
    fields = {s.name: str(config.unsaved(s.name)) for s in group.settings} | {name: text}
    response = post(admin, '/backtube/admin', group=group.key, **fields)
    assert response.status_code == 400
    assert 'class="bt-error"' in response.get_data(as_text=True)
    assert database['settings'].count_documents({}) == 0


def test_other_settings_cannot_be_saved(admin, database):
    post(admin, '/backtube/admin', group='recommendations', recommendations='true', mongo_uri='x')
    database['settings'].insert_one({'_id': 'mongo_uri', 'value': 'x'})
    database['settings'].insert_one({'_id': 'store_ttl_minutes', 'value': 'not a number'})
    settings._reload()
    assert config.mongo_uri != 'x'
    assert config.store_ttl_minutes == config.unsaved('store_ttl_minutes')


def test_the_last_values_apply_while_the_database_is_down(database, monkeypatch):
    settings.settings_store.save({'layout': '2010'}, 'admin')
    assert config.layout == '2010'

    def fail():
        raise ConnectionError

    monkeypatch.setattr(settings.settings_store, 'load', fail)
    monkeypatch.setattr(settings, '_next_load', 0)
    assert config.layout == '2010'


def test_innertube_versions_apply_at_once(database):
    settings.save({'innertube_web_version': '2.20300101.00.00'}, 'admin')
    assert WEB_PROFILE.client_version == '2.20300101.00.00'


def test_a_shorter_cleanup_interval_applies_at_once(database, monkeypatch):
    monkeypatch.setattr(maintenance, '_collection', lambda: database['maintenance'])
    now = users_store.store_base.now().replace(tzinfo=None)
    assert maintenance.try_claim('job', timedelta(hours=6), now)
    later = now + timedelta(hours=2)
    assert not maintenance.try_claim('job', timedelta(hours=6), later)
    assert maintenance.try_claim('job', timedelta(hours=1), later)
    assert not maintenance.try_claim('job', timedelta(hours=1), later)


def test_admins_manage_users(admin):
    someone = client_of('someone')
    page = post(admin, '/backtube/admin/users', user='someone', action='reset_password').get_data(as_text=True)
    password = re.search(r'someone is <strong>([\w-]+)</strong>', page)[1]
    assert someone.get('/login').status_code == 200  # signed out
    with app.test_request_context():
        assert accounts.check_login('someone', password)

    post(admin, '/backtube/admin/users', user='someone', action='disable')
    with app.test_request_context():
        assert accounts.check_login('someone', password) is None
    post(admin, '/backtube/admin/users', user='someone', action='enable')
    with app.test_request_context():
        assert accounts.check_login('someone', password)


def test_admins_cannot_lock_themselves_out(admin):
    assert post(admin, '/backtube/admin/users', user='admin', action='disable').status_code == 400
    # A new password keeps the session that shows it
    post(admin, '/backtube/admin/users', user='admin', action='reset_password')
    assert admin.get('/backtube/admin').status_code == 200


def test_admin_forms_need_a_token(admin, database):
    client_of('someone')
    assert admin.post('/backtube/admin/users', data={'user': 'someone', 'action': 'disable'}).status_code == 400
    assert admin.post('/backtube/admin', data={'group': 'recommendations'}).status_code == 400
    assert users_store.get('someone')['disabled'] is False
