"""Signing in and out, on pages of the chosen YouTube layout."""

from flask import redirect, render_template, request

from helpers import accounts
from logger import logger

from . import get_preferred_template
from .backtube import local_url


def _next_url() -> str:
    """The page to return to: ``next``, or else the one that led here."""

    return local_url(request.values.get('next')) or local_url(request.referrer) or '/'


def login_page():
    next_url = _next_url()
    if accounts.current_user():
        return redirect(next_url)

    error, status = '', 200
    username = ''
    if request.method == 'POST':
        accounts.check_csrf()
        username = request.form.get('username', '').strip()
        try:
            user = accounts.check_login(username, request.form.get('password', ''))
            if user:
                response = redirect(next_url, code=303)
                accounts.sign_in(response, user)
                return response
            error, status = 'The username or password you entered is incorrect.', 401
        except accounts.TooManyAttempts:
            error, status = 'Too many attempts to sign in. Try again in 15 minutes.', 429
        except Exception:
            logger.exception('login failed')
            error, status = "You can't sign in at the moment. Try again later.", 503

    return render_template(
        get_preferred_template('login'),
        username=username, next_url=next_url, error=error,
    ), status


def logout():
    next_url = _next_url()
    if next_url.startswith('/backtube/admin'):  # doesn't exist for visitors
        next_url = '/backtube'
    response = redirect(next_url)
    # A link, for browsers without JavaScript. Its token keeps other sites from signing users out.
    if accounts.is_csrf_token(request.args.get('token', ''), 'logout'):
        accounts.sign_out(response)
    return response
