"""Accounts, sessions and the login pages, on an in-memory database."""

import re
from datetime import timedelta

import pytest

from app import app
from helpers import accounts
from helpers.flags import LAYOUTS
from helpers.store import users as users_store

PASSWORD = 'correct horse'


@pytest.fixture
def user(database):
    return users_store.create('Alice', accounts.hash_password(PASSWORD))


def token_of(html):
    return re.search(r'name="csrf_token" value="(\w+)"', html)[1]


def sign_in(client, username='alice', password=PASSWORD, next_url='', **headers):
    token = token_of(client.get('/login').get_data(as_text=True))
    return client.post(
        '/login',
        data={'csrf_token': token, 'username': username, 'password': password, 'next': next_url},
        headers=headers,
    )


@pytest.mark.parametrize('layout', LAYOUTS)
def test_every_layout_signs_in_and_out(user, layout):
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', layout)
    page = client.get('/login').get_data(as_text=True)
    assert f'/{layout}/' in page or layout in ('2012', '2013')
    assert 'google' not in page.lower().replace('support.google.com', '')

    failed = sign_in(client, password='wrong password')
    assert failed.status_code == 401
    assert 'incorrect' in failed.get_data(as_text=True)
    assert 'value="alice"' in failed.get_data(as_text=True)

    response = sign_in(client, next_url='/watch?v=abc')
    assert (response.status_code, response.location) == (303, '/watch?v=abc')
    cookie = next(c for c in response.headers.getlist('Set-Cookie') if c.startswith('backtube_session='))
    assert 'HttpOnly' in cookie and 'SameSite=Lax' in cookie

    # Signed in: the login page has nothing to do any more
    assert client.get('/login').status_code == 302
    page = client.get('/').get_data(as_text=True)
    assert 'Alice' in page
    sign_out = re.search(r'href="(/logout\?token=\w+)"', page)[1]
    client.get(sign_out)
    assert client.get('/login').status_code == 200


def test_only_the_hash_of_a_session_is_stored(user, database):
    client = app.test_client()
    sign_in(client)
    token = client.get_cookie('backtube_session').value
    session = database['sessions'].find_one()
    assert token not in str(session)
    assert PASSWORD not in str(database['users'].find_one())


def test_sessions_end(user, database):
    client = app.test_client()
    sign_in(client)
    users_store.update('alice', {'disabled': True})
    assert client.get('/login').status_code == 200
    users_store.update('alice', {'disabled': False})
    assert client.get('/login').status_code == 302
    past = users_store.store_base.now() - timedelta(minutes=1)
    database['sessions'].update_many({}, {'$set': {'expires_at': past}})
    assert client.get('/login').status_code == 200


def test_disabled_users_cannot_sign_in(user):
    users_store.update('alice', {'disabled': True})
    assert sign_in(app.test_client()).status_code == 401


def test_unknown_users_get_the_same_answer(user):
    client = app.test_client()
    pages = [sign_in(client, name, 'wrong password') for name in ('alice', 'nobody')]
    texts = [re.sub(r'\w{64}|alice|nobody', '', page.get_data(as_text=True)) for page in pages]
    assert texts[0] == texts[1]


def test_forms_need_the_token_of_their_own_browser(user):
    client = app.test_client()
    data = {'username': 'alice', 'password': PASSWORD}
    assert client.post('/login', data=data).status_code == 400
    other = token_of(app.test_client().get('/login').get_data(as_text=True))
    assert client.post('/login', data={**data, 'csrf_token': other}).status_code == 400


def test_other_sites_cannot_sign_users_out(user):
    client = app.test_client()
    sign_in(client)
    client.get('/logout')
    client.get('/logout?token=' + '0' * 64)
    assert client.get('/login').status_code == 302


def test_failed_logins_are_limited(user):
    client = app.test_client()
    for _ in range(accounts.MAX_PER_USER_AND_ADDRESS):
        assert sign_in(client, password='wrong password').status_code == 401
    assert sign_in(client).status_code == 429  # even the right password
    # but not from another address, until the username's own limit
    elsewhere = {'X-Forwarded-For': '192.0.2.7'}
    assert sign_in(client, **elsewhere).status_code == 303


def test_a_username_is_limited_across_addresses(user, monkeypatch):
    monkeypatch.setattr(accounts, 'MAX_PER_USER', 3)
    client = app.test_client()
    codes = [sign_in(client, password='wrong password', **{'X-Forwarded-For': f'192.0.2.{n}'}).status_code for n in range(5)]
    assert codes == [401, 401, 401, 429, 429]


@pytest.mark.parametrize('target', [
    'http://example.com/watch?v=abc', '//example.com', 'http://localhost//example.com', '/\\example.com',
    'javascript:alert(1)', '/logout?token=x', '/login',
])
def test_login_never_leads_to_another_site(user, target):
    assert sign_in(app.test_client(), next_url=target).location == '/'


def test_login_returns_to_backtube_pages(user):
    assert sign_in(app.test_client(), next_url='/backtube/stats').location == '/backtube/stats'


def test_usernames_differ_by_more_than_case(user):
    assert users_store.create('ALICE', 'x') is None


def test_one_account_per_channel(database):
    assert users_store.create('first', 'x', channel={'id': 'UC1'})
    assert users_store.create('second', 'x', channel={'id': 'UC1'}) is None
    assert users_store.create('third', 'x') and users_store.create('fourth', 'x')


def test_a_channel_shows_once_approved():
    user = {'username': 'alice', 'channel': {'id': 'UC1', 'name': 'Alice TV'}, 'channel_status': 'pending'}
    assert accounts.display_name(user) == 'alice'
    assert accounts.display_name({**user, 'channel_status': 'approved'}) == 'Alice TV'


def test_command_line(database, monkeypatch, capsys):
    monkeypatch.setattr(accounts, '_read_password', lambda: PASSWORD)
    assert accounts.main(['create-admin', 'Boss']) == 0
    assert users_store.get('boss')['is_admin'] is True
    with pytest.raises(SystemExit, match='already'):
        accounts.main(['create-admin', 'boss'])
    client = app.test_client()
    sign_in(client, 'boss')
    monkeypatch.setattr(accounts, '_read_password', lambda: 'another password')
    accounts.main(['set-password', 'boss'])
    assert client.get('/login').status_code == 200  # signed out
    assert sign_in(client, 'boss', 'another password').status_code == 303
    monkeypatch.setattr(accounts, '_read_password', lambda: 'short')
    with pytest.raises(SystemExit, match='at least'):
        accounts.main(['create-admin', 'other'])
