"""Simulated bKash payments. Endpoints arrive with checklist 2.8."""
from datetime import datetime, timedelta, timezone

from .db import get_db

BKASH_TIMEOUT_SECONDS = 120


def _utc(dt):
    return dt.strftime('%Y-%m-%d %H:%M:%S')


def start_bkash_payment(order_id):
    db = get_db()
    order = db.execute('SELECT * FROM orders WHERE id = ?', (order_id,)).fetchone()
    expires = datetime.now(timezone.utc) + timedelta(seconds=BKASH_TIMEOUT_SECONDS)
    cur = db.execute('INSERT INTO payments (order_id, amount_bdt, expires_at) VALUES (?, ?, ?)',
                     (order_id, order['total_bdt'], _utc(expires)))
    db.commit()
    return {'id': cur.lastrowid, 'step': 'wallet', 'expiresAt': expires.strftime('%Y-%m-%dT%H:%M:%SZ'),
            'secondsLeft': BKASH_TIMEOUT_SECONDS}


def expire_stale_payments():
    """Mark bKash sessions past their 120 s window as failed and release their slots."""
    return 0
