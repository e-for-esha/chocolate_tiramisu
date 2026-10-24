"""Who is calling: the signed-in user (if any) and a per-browser session token."""
import secrets
from functools import wraps

from flask import g, session

from .db import query_one
from .errors import ApiError


def session_token():
    """Stable random id for this browser; ties guest carts and orders to it."""
    if 'sid' not in session:
        session['sid'] = secrets.token_urlsafe(24)
        session.permanent = True
    return session['sid']


def current_user():
    if 'current_user' not in g:
        user_id = session.get('user_id')
        g.current_user = query_one('SELECT * FROM users WHERE id = ?', (user_id,)) if user_id else None
    return g.current_user


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if current_user() is None:
            raise ApiError('Please sign in first.', 401, 'unauthorized')
        return view(*args, **kwargs)
    return wrapped


def staff_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user = current_user()
        if user is None:
            raise ApiError('Please sign in first.', 401, 'unauthorized')
        if user['role'] not in ('staff', 'admin'):
            raise ApiError('Staff access only.', 403, 'forbidden')
        return view(*args, **kwargs)
    return wrapped


def admin_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user = current_user()
        if user is None:
            raise ApiError('Please sign in first.', 401, 'unauthorized')
        if user['role'] != 'admin':
            raise ApiError('Admin access only.', 403, 'forbidden')
        return view(*args, **kwargs)
    return wrapped
