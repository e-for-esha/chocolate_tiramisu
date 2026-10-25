"""Who is calling: the signed-in user (if any) and a per-browser session token."""
import secrets

from .context import ctx
from .db import query_one
from .errors import ApiError


def session_token():
    """Stable random id for this browser; ties guest carts and orders to it."""
    session = ctx().session
    if 'sid' not in session:
        session['sid'] = secrets.token_urlsafe(24)
    return session['sid']


def current_user():
    g = ctx().g
    if 'current_user' not in g:
        user_id = ctx().session.get('user_id')
        g['current_user'] = query_one('SELECT * FROM users WHERE id = ?', (user_id,)) if user_id else None
    return g['current_user']


# Route dependencies: dependencies=[Depends(login_required)]

def login_required():
    if current_user() is None:
        raise ApiError('Please sign in first.', 401, 'unauthorized')


def staff_required():
    user = current_user()
    if user is None:
        raise ApiError('Please sign in first.', 401, 'unauthorized')
    if user['role'] not in ('staff', 'admin'):
        raise ApiError('Staff access only.', 403, 'forbidden')


def admin_required():
    user = current_user()
    if user is None:
        raise ApiError('Please sign in first.', 401, 'unauthorized')
    if user['role'] != 'admin':
        raise ApiError('Admin access only.', 403, 'forbidden')
