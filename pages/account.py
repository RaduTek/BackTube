"""Registering an account, and a user's own account page, both among the BackTube pages."""

from flask import Blueprint, redirect, render_template, request

from helpers import accounts, registration
from helpers.flags import chosen_layout, get_layout
from helpers.store import users as users_store
from logger import logger

bp = Blueprint('account', __name__)


# --- registering ----------------------------------------------------------------------

def _register_page(error: str = '', status: int = 200, **context):
    template = '2012/register.html.j2' if chosen_layout() == '2012' else 'backtube/register.html.j2'
    return render_template(template, error=error, mode=registration.mode(), **context), status


@bp.get('/register')
def register_page():
    """First the invite code and channel; once those are right, the username and password."""

    if accounts.current_user():
        return redirect('/backtube/account')
    code, channel_text = request.args.get('code', '').strip(), request.args.get('channel', '').strip()
    if registration.mode() == 'closed':
        return _register_page(status=403)

    invite = registration.usable_invite(code)
    if code and not invite:
        return _register_page("That invite code doesn't work, or was used already.", 400, code=code, channel_text=channel_text)
    if not invite and registration.mode() != 'open':
        return _register_page(channel_text=channel_text)

    channel = invite.get('channel') if invite else None
    is_fixed = channel is not None
    if not channel and channel_text:
        channel = registration.find_channel(channel_text)
        if not channel:
            return _register_page(registration.CHANNEL_NOT_FOUND, 400, code=code, channel_text=channel_text)
    if channel and users_store.with_channel(channel['id']):
        return _register_page(registration.CHANNEL_TAKEN, 409, code=code)
    return _register_page(code=code, channel=channel, is_fixed=is_fixed)


@bp.post('/register')
def register():
    if accounts.current_user():
        return redirect('/backtube/account', code=303)
    accounts.check_csrf()
    form = request.form
    code, username, password = form.get('code', ''), form.get('username', '').strip(), form.get('password', '')
    invite = registration.usable_invite(code)
    channel = (invite or {}).get('channel') or registration.find_channel(form.get('channel', ''))
    if not channel:
        return _register_page(registration.CHANNEL_NOT_FOUND, 400, code=code)
    try:
        if password != form.get('repeat', ''):
            raise registration.RegistrationError("The passwords don't match.")
        user = registration.register(username, password, channel, code)
    except registration.RegistrationError as error:
        return _register_page(
            str(error), 400, code=code, channel=channel, username=username,
            is_fixed=bool(invite and invite.get('channel')),
        )
    # The last step in 2012 is to choose channels
    welcome = '/channels?note=registered' if chosen_layout() == '2012' else '/backtube/account?note=welcome'
    response = redirect(welcome, code=303)
    accounts.sign_in(response, user)
    return response


# --- the user's account ---------------------------------------------------------------

NOTES = {
    'welcome': 'Welcome to BackTube! Your account is ready.',
    'password': 'Your password was changed. Other browsers were signed out.',
    'channel': 'Your channel was saved.',
}


def _base() -> str:
    """This page's address: 2012 has its own account settings, with the same forms."""

    return '/backtube/account' if request.path.startswith('/backtube/') else '/account'


def _account_page(error: str = '', status: int = 200, **context):
    return render_template(
        'backtube/account.html.j2' if _base() != '/account' else '2012/account.html.j2',
        user=accounts.current_user(), error=error, section=context.pop('section', 'overview'),
        note=NOTES.get(request.args.get('note', '')), **context,
    ), status


@bp.get('/account')
def account_page():
    if not accounts.current_user():
        return redirect(f'/login?next={_base()}')
    channel_text = request.args.get('channel', '').strip()
    if channel_text and _can_choose_channel():
        channel = registration.find_channel(channel_text)
        if not channel:
            return _account_page(registration.CHANNEL_NOT_FOUND, 400, channel_text=channel_text)
        return _account_page(found=channel)
    return _account_page()


def _can_choose_channel() -> bool:
    user = accounts.current_user()
    return not accounts.channel_of(user) or bool(user.get('is_admin'))


@bp.post('/account')
def change_account():
    user = accounts.current_user()
    if not user:
        return redirect(f'/login?next={_base()}', code=303)
    accounts.check_csrf()
    form = request.form

    if form.get('form') == 'channel':
        channel = registration.find_channel(form.get('channel', '')) if _can_choose_channel() else None
        if not channel:
            return _account_page(registration.CHANNEL_NOT_FOUND, 400)
        if not registration.claim_channel(user, channel):
            return _account_page(registration.CHANNEL_TAKEN, 409)
        return redirect(f'{_base()}?note=channel', code=303)
    if form.get('form') == 'sign_out':
        response = redirect('/', code=303)
        accounts.sign_out(response)
        accounts.sign_out_everywhere(user['_id'])
        return response

    try:
        if not accounts.check_login(user['username'], form.get('current', '')):
            return _account_page('Your current password is incorrect.', 400)
    except accounts.TooManyAttempts:
        return _account_page('Too many attempts. Try again in 15 minutes.', 429)
    password = form.get('password', '')
    if error := accounts.password_error(password) or ("The passwords don't match." if password != form.get('repeat') else ''):
        return _account_page(error, 400)
    users_store.update(user['_id'], {'password_hash': accounts.hash_password(password)})
    accounts.sign_out_everywhere(user['_id'], keep_this_session=True)
    logger.info('accounts: %s changed their password', user['_id'])
    return redirect(f'{_base()}?note=password', code=303)


def layout_account_page():
    """The same in the style of 2012."""

    return account_page() if get_layout() == '2012' else redirect('/backtube/account')


def advanced_page():
    if get_layout() != '2012':
        return redirect('/backtube/account')
    if not accounts.current_user():
        return redirect('/login?next=/account_advanced')
    return _account_page(section='advanced')
