"""Invites, registering, and who approves channels. The channels are made up."""

import re
from datetime import timedelta
from unittest import mock

import pytest
from test_admin import client_of, post

from app import app
from helpers import accounts, registration, settings
from helpers.store import invites as invites_store
from helpers.store import users as users_store

CHANNELS = {name: {'id': f'UC{name}', 'name': name.title(), 'handle': name, 'thumbnail_url': ''} for name in ('cats', 'dogs')}
CHANNELS |= {channel['id']: channel for channel in CHANNELS.values()}


@pytest.fixture(autouse=True)
def channels():
    with mock.patch.object(registration, 'find_channel', side_effect=lambda text: CHANNELS.get(text.strip().lstrip('@'))):
        yield


def register(client=None, username='newbie', code='', channel='UCcats', password='password', repeat=None):
    client = client or app.test_client()
    token = re.search(r'name="csrf_token" value="(\w+)"', client.get('/login').get_data(as_text=True))[1]
    return client.post('/backtube/register', data={
        'csrf_token': token, 'username': username, 'code': code, 'channel': channel,
        'password': password, 'repeat': password if repeat is None else repeat,
    })


def test_an_invite_works_once():
    code = invites_store.create('admin')
    assert register(code=code.lower()).status_code == 303  # typed without capitals
    response = register(username='second', code=code, channel='UCdogs')
    assert response.status_code == 400 and 'invite code' in response.get_data(as_text=True)
    assert users_store.get('second') is None


def test_only_one_of_two_requests_gets_the_code():
    code = invites_store.create('admin')
    assert [invites_store.use(code, 'a'), invites_store.use(code, 'b')] == [True, False]


def test_a_chosen_channel_waits_for_the_admin():
    client = app.test_client()
    register(client, code=invites_store.create('admin'))
    user = users_store.get('newbie')
    assert user['channel_status'] == 'pending' and accounts.channel_of(user) is None
    assert 'still has to check' in client.get('/backtube/account').get_data(as_text=True)

    admin = client_of('admin', is_admin=True)
    post(admin, '/backtube/admin/users', user='newbie', action='approve_channel', channel_id='UCcats')
    assert accounts.display_name(users_store.get('newbie')) == 'Cats'


def test_an_invites_channel_cannot_be_changed():
    code = invites_store.create('admin', channel=CHANNELS['cats'])
    page = app.test_client().get(f'/backtube/register?code={code}&channel=dogs').get_data(as_text=True)
    assert 'Cats' in page and 'Dogs' not in page
    register(code=code, channel='UCdogs')
    user = users_store.get('newbie')
    assert (user['channel']['id'], user['channel_status']) == ('UCcats', 'approved')


def test_approval_is_for_the_channel_the_admin_saw():
    users_store.create('newbie', 'x', channel=CHANNELS['dogs'], channel_status='pending')
    admin = client_of('admin', is_admin=True)
    response = post(admin, '/backtube/admin/users', user='newbie', action='approve_channel', channel_id='UCcats')
    assert response.status_code == 409
    assert users_store.get('newbie')['channel_status'] == 'pending'


def test_rejected_users_choose_again():
    client = client_of('newbie', channel=CHANNELS['cats'], channel_status='pending')
    admin = client_of('admin', is_admin=True)
    post(admin, '/backtube/admin/users', user='newbie', action='reject_channel')
    assert users_store.with_channel('UCcats') is None
    assert "didn't accept" in client.get('/backtube/account').get_data(as_text=True)
    post(client, '/backtube/account', form='channel', channel='UCdogs')
    assert users_store.get('newbie')['channel_status'] == 'pending'


def test_approved_users_cannot_switch_channels():
    client = client_of('newbie', channel=CHANNELS['cats'], channel_status='approved')
    assert post(client, '/backtube/account', form='channel', channel='UCdogs').status_code == 400
    assert users_store.get('newbie')['channel']['id'] == 'UCcats'


@pytest.mark.parametrize('fields, text', [
    ({'username': 'TAKEN'}, 'taken'), ({'channel': 'UCdogs'}, 'already has'), ({'password': 'short'}, 'at least'),
    ({'repeat': 'different'}, 'match'), ({'username': 'a b'}, 'letters'), ({'channel': 'nothing'}, 'be found'),
])
def test_mistakes_keep_the_invite(fields, text):
    users_store.create('taken', 'x', channel=CHANNELS['dogs'])
    code = invites_store.create('admin')
    response = register(code=code, **fields)
    assert response.status_code == 400
    assert text in response.get_data(as_text=True).replace('&#39;', "'")
    assert invites_store.get_usable(code)


def test_revoked_and_expired_codes_do_not_work():
    revoked = invites_store.create('admin')
    invites_store.revoke(revoked)
    now = users_store.store_base.now()
    expired = invites_store.create('admin', valid_until=now - timedelta(minutes=1))
    valid = invites_store.create('admin', valid_until=now + timedelta(days=1))
    assert [bool(invites_store.get_usable(code)) for code in (revoked, expired, valid, '', 'AAAA')] == [False, False, True, False, False]
    assert sorted(invite['state'] for invite in invites_store.list_all()) == ['expired', 'revoked', 'unused']


@pytest.mark.parametrize('mode, without_code, with_code', [('closed', 400, 400), ('invite', 400, 303), ('open', 303, 303)])
def test_modes(mode, without_code, with_code):
    settings.settings_store.save({'registration': mode}, 'admin')
    settings._reload()
    assert register(username='without', channel='UCdogs').status_code == without_code
    assert register(username='with-code', code=invites_store.create('admin')).status_code == with_code
    assert app.test_client().get('/backtube/register').status_code == (403 if mode == 'closed' else 200)


def test_unknown_modes_are_closed(monkeypatch):
    monkeypatch.setattr(registration, 'config', mock.Mock(registration='anything'))
    assert registration.mode() == 'closed'


def test_registrations_are_limited_per_address(monkeypatch):
    monkeypatch.setattr(registration, 'MAX_ATTEMPTS', 1)
    register(password='short')
    assert 'Too many' in register(code=invites_store.create('admin')).get_data(as_text=True)


def test_admins_create_and_revoke_invites():
    admin = client_of('admin', is_admin=True)
    response = post(admin, '/backtube/admin/invites', channel='@cats', days='7', note='for <Cat>')
    page = admin.get(response.location).get_data(as_text=True)
    invite = invites_store.list_all()[0]
    assert f'http://localhost/backtube/register?code={invite["_id"]}' in page
    assert invite['channel']['id'] == 'UCcats' and 'for &lt;Cat&gt;' in page
    post(admin, '/backtube/admin/invites', revoke=invite['_id'])
    assert invites_store.get_usable(invite['_id']) is None
    for wrong in ({'days': '0'}, {'days': 'x'}, {'channel': 'nothing'}):
        assert post(admin, '/backtube/admin/invites', **wrong).status_code == 400


def test_changing_the_password_signs_out_other_browsers():
    client = client_of('newbie')
    other = app.test_client()
    with app.test_request_context():
        response = app.make_response('')
        accounts.sign_in(response, users_store.get('newbie'))
    other.set_cookie('backtube_session', response.headers['Set-Cookie'].split('=', 1)[1].split(';')[0])
    fields = {'form': 'password', 'password': 'new password', 'repeat': 'new password'}
    assert post(client, '/backtube/account', current='wrong one', **fields).status_code == 400
    assert post(client, '/backtube/account', current='password', **fields).status_code == 303
    assert client.get('/backtube/account').status_code == 200
    assert other.get('/backtube/account').status_code == 302


def test_registering_in_2012():
    client = app.test_client()
    client.set_cookie('backtube_preferred_version', '2012')
    code = invites_store.create('admin')
    assert 'signup-steps' in client.get('/backtube/register').text
    assert 'name="username"' in client.get(f'/backtube/register?code={code}&channel=UCcats').text
    assert register(client, code=code).headers['Location'] == '/channels?note=registered'
    assert 'You are now registered' in client.get('/channels?note=registered').text
