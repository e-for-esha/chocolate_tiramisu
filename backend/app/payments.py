"""Simulated bKash checkout: wallet number -> OTP -> PIN within 120 seconds.

Nothing talks to bKash and no money moves. The PIN is checked for format and never stored.
"""
import hmac
import math
import re
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter

from . import notify
from .context import ctx
from .db import get_db, query_all, query_one
from .errors import ApiError
from .orders import add_event, can_view, confirm_order, serialize_order
from .validation import Fields, json_body

router = APIRouter(prefix='/api/payments', tags=['payments'])

BKASH_TIMEOUT_SECONDS = 120
MAX_ATTEMPTS = 3
# Demo wallet that always fails, so the failure path can be shown
FAIL_WALLET = '01700000000'
WALLET_RE = re.compile(r'^01[3-9]\d{8}$')
PIN_RE = re.compile(r'^\d{5}$')
TRX_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'


def _now():
    return datetime.now(timezone.utc)


def _db_time(dt):
    return dt.strftime('%Y-%m-%d %H:%M:%S')


def _seconds_left(payment):
    expires = datetime.strptime(payment['expires_at'], '%Y-%m-%d %H:%M:%S').replace(tzinfo=timezone.utc)
    return max(0, math.ceil((expires - _now()).total_seconds()))


def serialize_payment(payment):
    return {
        'id': payment['id'],
        'method': payment['method'],
        'step': payment['step'],
        'amountBdt': payment['amount_bdt'],
        'walletMasked': payment['wallet_masked'],
        'trxId': payment['trx_id'],
        'failureReason': payment['failure_reason'],
        'secondsLeft': _seconds_left(payment) if payment['step'] not in ('paid', 'failed') else 0,
    }


def start_bkash_payment(order_id):
    db = get_db()
    order = db.execute('SELECT * FROM orders WHERE id = ?', (order_id,)).fetchone()
    # Whole seconds, so the stored time (no microseconds) gives back exactly 120 s
    expires = _now().replace(microsecond=0) + timedelta(seconds=BKASH_TIMEOUT_SECONDS)
    payment_id = db.insert('INSERT INTO payments (order_id, amount_bdt, expires_at) VALUES (?, ?, ?)',
                           (order_id, order['total_bdt'], _db_time(expires)))
    db.commit()
    return serialize_payment(query_one('SELECT * FROM payments WHERE id = ?', (payment_id,)))


def _fail(payment, reason):
    """Fail the payment and the order; the delivery slot is released with it."""
    db = get_db()
    db.execute("UPDATE payments SET step = 'failed', failure_reason = ?, otp = NULL, wallet_last = NULL WHERE id = ?",
               (reason, payment['id']))
    order = db.execute('SELECT * FROM orders WHERE id = ?', (payment['order_id'],)).fetchone()
    if order['status'] == 'placed':
        db.execute("UPDATE orders SET status = 'payment_failed', payment_status = 'failed' WHERE id = ?", (order['id'],))
        add_event(db, order['id'], 'payment_failed', 'system', reason)
    db.commit()


def expire_stale_payments():
    """Fail bKash sessions past their 120 s window. Returns how many expired."""
    stale = query_all("SELECT * FROM payments WHERE step NOT IN ('paid', 'failed') AND expires_at <= ?",
                      (_db_time(_now()),))
    for payment in stale:
        _fail(payment, 'The payment session expired after 120 seconds.')
    return len(stale)


def _load(payment_id, expected_step=None):
    expire_stale_payments()
    payment = query_one('SELECT * FROM payments WHERE id = ?', (payment_id,))
    order = payment and query_one('SELECT * FROM orders WHERE id = ?', (payment['order_id'],))
    if payment is None or not can_view(order):
        raise ApiError('Payment not found.', 404, 'payment_not_found')
    if expected_step and payment['step'] != expected_step:
        if payment['step'] == 'failed':
            raise ApiError(payment['failure_reason'] or 'This payment has failed.', 409, 'payment_failed')
        raise ApiError('This payment is at a different step.', 409, 'wrong_step')
    return payment


def _wrong_attempt(payment, message):
    attempts = payment['attempts'] + 1
    if attempts >= MAX_ATTEMPTS:
        _fail(payment, 'Too many incorrect attempts.')
        raise ApiError('Too many incorrect attempts. The payment was cancelled.', 409, 'payment_failed')
    db = get_db()
    db.execute('UPDATE payments SET attempts = ? WHERE id = ?', (attempts, payment['id']))
    db.commit()
    raise ApiError(message, 422, 'validation_failed', {'value': message})


def _response(payment_id, extra=None):
    payment = query_one('SELECT * FROM payments WHERE id = ?', (payment_id,))
    order = query_one('SELECT * FROM orders WHERE id = ?', (payment['order_id'],))
    body = {'payment': serialize_payment(payment), 'order': serialize_order(order)}
    body.update(extra or {})
    return body


@router.get('/{payment_id:int}')
def payment_status(payment_id: int):
    return _response(_load(payment_id)['id'])


@router.post('/{payment_id:int}/wallet')
def submit_wallet(payment_id: int):
    payment = _load(payment_id, 'wallet')
    fields = Fields(json_body())
    wallet = fields.text('wallet', max_len=11)
    fields.check()
    if not WALLET_RE.match(wallet):
        raise ApiError('Enter an 11-digit bKash number starting with 01.', 422, 'validation_failed',
                       {'wallet': 'Enter an 11-digit bKash number starting with 01.'})

    otp = f'{secrets.randbelow(900000) + 100000}'
    db = get_db()
    db.execute("UPDATE payments SET step = 'otp', wallet_masked = ?, wallet_last = ?, otp = ? WHERE id = ?",
               (wallet[:3] + '*****' + wallet[-3:], wallet, otp, payment['id']))
    db.commit()
    notify.sms(wallet, f'Your bKash verification code is {otp}. (Simulated message)')
    extra = {'demoOtp': otp} if ctx().config['DEMO_MODE'] else {}
    return _response(payment['id'], extra)


@router.post('/{payment_id:int}/otp')
def submit_otp(payment_id: int):
    payment = _load(payment_id, 'otp')
    otp = json_body().get('otp')
    if not isinstance(otp, str) or not hmac.compare_digest(otp, payment['otp'] or ''):
        _wrong_attempt(payment, 'The verification code is incorrect.')
    db = get_db()
    db.execute("UPDATE payments SET step = 'pin', otp = NULL, attempts = 0 WHERE id = ?", (payment['id'],))
    db.commit()
    return _response(payment['id'])


@router.post('/{payment_id:int}/confirm')
def confirm_payment(payment_id: int):
    payment = _load(payment_id, 'pin')
    pin = json_body().get('pin')
    if not isinstance(pin, str) or not PIN_RE.match(pin):
        _wrong_attempt(payment, 'The PIN must be 5 digits.')

    if payment['wallet_last'] == FAIL_WALLET:
        _fail(payment, 'Insufficient balance in this bKash account.')
        return _response(payment['id'])

    trx_id = 'TRX' + ''.join(secrets.choice(TRX_ALPHABET) for _ in range(10))
    db = get_db()
    db.execute("UPDATE payments SET step = 'paid', trx_id = ?, wallet_last = NULL WHERE id = ?", (trx_id, payment['id']))
    db.commit()
    confirm_order(payment['order_id'], 'paid', 'system', f'bKash {trx_id}')
    return _response(payment['id'])


@router.post('/{payment_id:int}/cancel')
def cancel_payment(payment_id: int):
    payment = _load(payment_id)
    if payment['step'] not in ('paid', 'failed'):
        _fail(payment, 'Payment cancelled by the customer.')
    return _response(payment['id'])
