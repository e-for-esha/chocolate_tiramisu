import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from werkzeug.security import check_password_hash, generate_password_hash

from . import notify
from .cart import merge_guest_cart_into
from .context import ctx
from .db import execute, get_db, query_one
from .errors import ApiError
from .identity import current_user, session_token
from .ratelimit import rate_limited
from .validation import Fields, json_body, password_problems

router = APIRouter(prefix='/api/auth', tags=['auth'])

RESET_TOKEN_MINUTES = 60
# A real hash to compare against when the email is unknown, so timing doesn't reveal accounts
_DUMMY_HASH = generate_password_hash('not-a-real-password')


def serialize_user(user):
    if user is None:
        return None
    return {
        'id': user['id'],
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
        'phone': user['phone'],
        'city': user['city'],
        'address': {
            'recipientName': user['address_recipient'],
            'zoneId': user['address_zone_id'],
            'windowId': user['address_window_id'],
            'street': user['address_street'],
            'instructions': user['address_instructions'],
        },
    }


def _start_session(user):
    session_token()  # keep the browser's guest token so its orders stay visible
    ctx().session['user_id'] = user['id']
    merge_guest_cart_into(user['id'])


def _check_password(fields, name='password'):
    password = fields.data.get(name)
    if not isinstance(password, str) or not password:
        fields.errors[name] = 'This field is required.'
        return ''
    problems = password_problems(password)
    if problems:
        fields.errors[name] = 'Password needs ' + ', '.join(problems) + '.'
    return password


def _hash_token(token):
    return hashlib.sha256(token.encode()).hexdigest()


@router.post('/signup', status_code=201, dependencies=[Depends(rate_limited(10, 300))])
def signup():
    fields = Fields(json_body())
    name = fields.text('name', min_len=2, max_len=80)
    email = fields.email()
    password = _check_password(fields)
    city = fields.text('city', required=False, max_len=80)
    fields.check()

    if query_one('SELECT 1 FROM users WHERE email = ?', (email,)):
        raise ApiError('An account with this email already exists.', 409, 'email_taken',
                       {'email': 'An account with this email already exists.'})
    cur = execute('INSERT INTO users (name, email, password_hash, city) VALUES (?, ?, ?, ?)',
                  (name, email, generate_password_hash(password), city))
    user = query_one('SELECT * FROM users WHERE id = ?', (cur.lastrowid,))
    _start_session(user)
    notify.email(email, 'Welcome to Chocolate Tiramisu by Esha',
                 f'Hello {name},\n\nYour atelier account is ready. We look forward to your first reservation.')
    return {'user': serialize_user(user)}


@router.post('/signin', dependencies=[Depends(rate_limited(10, 300))])
def signin():
    fields = Fields(json_body())
    email = fields.email()
    password = fields.text('password', max_len=200)
    fields.check()

    user = query_one('SELECT * FROM users WHERE email = ?', (email,))
    valid = check_password_hash(user['password_hash'] if user else _DUMMY_HASH, password)
    if user is None or not valid:
        raise ApiError('Email or password is incorrect.', 401, 'invalid_credentials')
    _start_session(user)
    return {'user': serialize_user(user)}


@router.post('/signout')
def signout():
    ctx().session.pop('user_id', None)
    ctx().session.pop('cart_id', None)
    return {'user': None}


@router.get('/me')
def me():
    return {'user': serialize_user(current_user())}


@router.post('/password/forgot', dependencies=[Depends(rate_limited(5, 300))])
def forgot_password():
    fields = Fields(json_body())
    email = fields.email()
    fields.check()

    response = {'ok': True}
    user = query_one('SELECT * FROM users WHERE email = ?', (email,))
    if user:
        token = secrets.token_urlsafe(32)
        expires = datetime.now(timezone.utc) + timedelta(minutes=RESET_TOKEN_MINUTES)
        execute('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
                (user['id'], _hash_token(token), expires.strftime('%Y-%m-%d %H:%M:%S')))
        link = f"{ctx().config['FRONTEND_URL']}/account?reset={token}"
        notify.email(email, 'Reset your password',
                     f'Hello {user["name"]},\n\nUse this link within {RESET_TOKEN_MINUTES} minutes to choose a '
                     f'new password:\n{link}\n\nIf you did not ask for this, ignore this email.')
        if ctx().config['DEMO_MODE']:
            # No real email exists in the demo, so hand the link to the storefront
            response['demoResetToken'] = token
    # Same answer either way, so the endpoint doesn't reveal who has an account
    return response


@router.post('/password/reset', dependencies=[Depends(rate_limited(10, 300))])
def reset_password():
    fields = Fields(json_body())
    token = fields.text('token', max_len=200)
    password = _check_password(fields)
    fields.check()

    now = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')
    reset = query_one(
        'SELECT * FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?',
        (_hash_token(token), now))
    if reset is None:
        raise ApiError('This reset link is invalid or has expired. Request a new one.', 400, 'invalid_token')

    db = get_db()
    db.execute('UPDATE users SET password_hash = ? WHERE id = ?', (generate_password_hash(password), reset['user_id']))
    # One link, one use: retire this and any other outstanding links
    db.execute('UPDATE password_resets SET used_at = ? WHERE user_id = ? AND used_at IS NULL', (now, reset['user_id']))
    db.commit()
    user = query_one('SELECT email FROM users WHERE id = ?', (reset['user_id'],))
    return {'ok': True, 'email': user['email']}
