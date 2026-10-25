import json
import secrets

from fastapi import APIRouter, Depends

from . import notify
from .cart import _find_cart, cart_lines
from .context import ctx
from .db import get_db, query_all, query_one
from .delivery import check_slot, get_zone, parse_date
from .errors import ApiError
from .identity import current_user, login_required, session_token
from .pricing import compute_totals
from .ratelimit import rate_limited
from .validation import Fields, json_body

router = APIRouter(prefix='/api/orders', tags=['orders'])

PAYMENT_METHODS = ('bKash', 'COD')
STATUS_LABELS = {
    'placed': 'Placed',
    'confirmed': 'Confirmed',
    'in_production': 'Hand-crafting',
    'dispatched': 'Out for dispatch',
    'delivered': 'Delivered',
    'payment_failed': 'Payment failed',
    'cancelled': 'Cancelled',
}
CANCELLABLE = ('placed', 'confirmed')


# --- helpers ---------------------------------------------------------------

def serialize_order(order):
    items = query_all('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', (order['id'],))
    events = query_all('SELECT * FROM order_events WHERE order_id = ? ORDER BY id', (order['id'],))
    payment = query_one('SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1', (order['id'],))
    return {
        'number': order['number'],
        'createdAt': order['created_at'].replace(' ', 'T') + 'Z',
        'email': order['email'],
        'phone': order['phone'],
        'recipientName': order['recipient_name'],
        'zoneId': order['zone_id'],
        'zoneName': order['zone_name'],
        'address': order['address'],
        'instructions': order['instructions'],
        'date': order['delivery_date'],
        'windowId': order['window_id'],
        'timeWindow': order['window_label'],
        'method': order['payment_method'],
        'paymentStatus': order['payment_status'],
        'trxId': payment['trx_id'] if payment else None,
        'wallet': payment['wallet_masked'] if payment else None,
        'status': order['status'],
        'statusLabel': STATUS_LABELS[order['status']],
        'events': [{'status': e['status'], 'at': e['created_at'], 'actor': e['actor'], 'note': e['note']} for e in events],
        'items': [{
            'productId': i['product_id'], 'name': i['name'], 'quantity': i['quantity'],
            'priceBdt': i['price_bdt'], 'priceUsd': i['price_usd'],
            'boxConfig': json.loads(i['box_config']) if i['box_config'] else None,
        } for i in items],
        'giftNote': order['gift_note'],
        'ribbonColor': order['ribbon_color'],
        'voucher': order['voucher_code'],
        'totals': {
            'subtotalBdt': order['subtotal_bdt'], 'subtotalUsd': order['subtotal_usd'],
            'discountBdt': order['discount_bdt'], 'discountUsd': order['discount_usd'],
            'shippingBdt': order['delivery_fee_bdt'], 'shippingUsd': order['delivery_fee_usd'],
            'totalBdt': order['total_bdt'], 'totalUsd': order['total_usd'],
        },
    }


def add_event(db, order_id, status, actor='system', note=''):
    db.execute('INSERT INTO order_events (order_id, status, actor, note) VALUES (?, ?, ?, ?)',
               (order_id, status, actor, note))


def _new_order_number(db):
    while True:
        number = f'ESH-{secrets.randbelow(900000) + 100000}'
        if db.execute('SELECT 1 FROM orders WHERE number = ?', (number,)).fetchone() is None:
            return number


def can_view(order):
    user = current_user()
    if user and (order['user_id'] == user['id'] or user['role'] in ('staff', 'admin')):
        return True
    return order['session_token'] == session_token()


def get_viewable_order(number):
    order = query_one('SELECT * FROM orders WHERE number = ?', ((number or '').upper(),))
    if order is None or not can_view(order):
        raise ApiError('Order not found.', 404, 'order_not_found')
    return order


def clear_cart_for(order):
    """Empty the tray the order came from once the order is confirmed."""
    db = get_db()
    if order['user_id']:
        cart = db.execute('SELECT id FROM carts WHERE user_id = ?', (order['user_id'],)).fetchone()
    else:
        cart = _find_cart()
    if cart:
        db.execute('DELETE FROM cart_items WHERE cart_id = ?', (cart['id'],))
        db.execute("UPDATE carts SET gift_note = '', voucher_code = NULL WHERE id = ?", (cart['id'],))


def confirm_order(order_id, payment_status, actor='system', note=''):
    """Move a placed order to confirmed: count the voucher, clear the tray, email the customer."""
    db = get_db()
    order = db.execute('SELECT * FROM orders WHERE id = ?', (order_id,)).fetchone()
    db.execute("UPDATE orders SET status = 'confirmed', payment_status = ? WHERE id = ?", (payment_status, order_id))
    add_event(db, order_id, 'confirmed', actor, note)
    if order['voucher_code']:
        db.execute('UPDATE vouchers SET used_count = used_count + 1 WHERE code = ?', (order['voucher_code'],))
    clear_cart_for(order)
    db.commit()

    order = query_one('SELECT * FROM orders WHERE id = ?', (order_id,))
    lines = '\n'.join(f"- {i['name']} x{i['quantity']}"
                      for i in query_all('SELECT * FROM order_items WHERE order_id = ?', (order_id,)))
    payment = 'Cash on Delivery' if order['payment_method'] == 'COD' else 'bKash (simulated)'
    notify.email(order['email'], f"Reservation {order['number']} confirmed",
                 f"Hello {order['recipient_name']},\n\nYour reservation {order['number']} is confirmed.\n\n{lines}\n\n"
                 f"Delivery: {order['delivery_date']}, {order['window_label']}\nTo: {order['address']}, "
                 f"{order['zone_name']}\nPayment: {payment}\nTotal: ৳{order['total_bdt']:,}")
    return order


# --- endpoints -------------------------------------------------------------

@router.post('', status_code=201, dependencies=[Depends(rate_limited(20, 300))])
def create_order():
    from .payments import expire_stale_payments, start_bkash_payment

    data = json_body()
    fields = Fields(data)
    email = fields.email()
    phone = fields.phone()
    recipient = fields.text('recipientName', min_len=2, max_len=80)
    address = fields.text('address', min_len=5, max_len=200)
    instructions = fields.text('instructions', required=False, max_len=300)
    method = fields.choice('paymentMethod', PAYMENT_METHODS)
    fields.text('deliveryDate', max_len=10)
    fields.text('zone', max_len=40)
    fields.text('timeWindow', max_len=40)
    fields.check()

    day = parse_date(data['deliveryDate'])
    zone = get_zone(data['zone'])
    cart = _find_cart()
    lines = cart_lines(cart)
    if not lines:
        raise ApiError('Your Atelier Tray is empty.', 422, 'cart_empty')
    totals = compute_totals(lines, cart['voucher_code'], zone)
    if cart['voucher_code'] and totals['voucherError']:
        raise ApiError(totals['voucherError'], 422, 'invalid_voucher')

    user = current_user()
    expire_stale_payments()
    db = get_db()
    db.commit()
    # Lock the database for writing so the capacity check and the insert can't interleave
    db.execute('BEGIN IMMEDIATE')
    try:
        window = check_slot(day, data['timeWindow'], sweep=False)
        number = _new_order_number(db)
        cur = db.execute(
            """INSERT INTO orders (number, user_id, session_token, email, phone, recipient_name, zone_id, zone_name,
                 address, instructions, delivery_date, window_id, window_label, subtotal_bdt, subtotal_usd,
                 discount_bdt, discount_usd, delivery_fee_bdt, delivery_fee_usd, total_bdt, total_usd,
                 voucher_code, gift_note, ribbon_color, payment_method)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (number, user['id'] if user else None, session_token(), email, phone, recipient, zone['id'], zone['name'],
             address, instructions, day.isoformat(), window['id'], window['label'], totals['subtotalBdt'],
             totals['subtotalUsd'], totals['discountBdt'], totals['discountUsd'], totals['shippingBdt'],
             totals['shippingUsd'], totals['totalBdt'], totals['totalUsd'], totals['voucherCode'],
             cart['gift_note'], cart['ribbon_color'], method))
        order_id = cur.lastrowid
        db.executemany(
            """INSERT INTO order_items (order_id, product_id, name, price_bdt, price_usd, quantity, box_config)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            [(order_id, line['product_id'], line['name'], line['price_bdt'], line['price_usd'], line['quantity'],
              json.dumps(line['box_config']) if line['box_config'] else None) for line in lines])
        add_event(db, order_id, 'placed', 'customer')
        db.commit()
    except Exception:
        db.rollback()
        raise

    payment = None
    if method == 'COD':
        confirm_order(order_id, 'due_on_delivery')
    else:
        payment = start_bkash_payment(order_id)

    order = query_one('SELECT * FROM orders WHERE id = ?', (order_id,))
    return {'order': serialize_order(order), 'payment': payment}


@router.get('', dependencies=[Depends(login_required)])
def my_orders():
    rows = query_all('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', (current_user()['id'],))
    return {'orders': [serialize_order(r) for r in rows]}


@router.get('/track', dependencies=[Depends(rate_limited(30, 300))])
def track_order():
    args = ctx().request.query_params
    number = args.get('number', '').strip().upper()
    email = args.get('email', '').strip()
    order = query_one('SELECT * FROM orders WHERE number = ? AND email = ?', (number, email)) if number and email else None
    if order is None:
        raise ApiError("We couldn't find an order with that number and email.", 404, 'order_not_found')
    return {'order': serialize_order(order)}


@router.get('/{number}')
def order_detail(number: str):
    return {'order': serialize_order(get_viewable_order(number))}


@router.post('/{number}/cancel')
def cancel_order(number: str):
    order = get_viewable_order(number)
    if order['status'] not in CANCELLABLE:
        raise ApiError('This order can no longer be cancelled.', 409, 'not_cancellable')
    cancel(order, 'customer')
    return {'order': serialize_order(query_one('SELECT * FROM orders WHERE id = ?', (order['id'],)))}


def cancel(order, actor, note=''):
    """Cancel and release the slot; a paid bKash order is marked refunded (simulated)."""
    db = get_db()
    payment_status = 'refunded' if order['payment_status'] == 'paid' else order['payment_status']
    if payment_status == 'pending':
        payment_status = 'failed'
        db.execute("UPDATE payments SET step = 'failed', failure_reason = 'Order cancelled' "
                   "WHERE order_id = ? AND step NOT IN ('paid', 'failed')", (order['id'],))
    db.execute("UPDATE orders SET status = 'cancelled', payment_status = ? WHERE id = ?", (payment_status, order['id']))
    add_event(db, order['id'], 'cancelled', actor, note)
    db.commit()
    refund_note = ' Your bKash payment has been refunded (simulated).' if payment_status == 'refunded' else ''
    notify.email(order['email'], f"Reservation {order['number']} cancelled",
                 f"Your reservation {order['number']} has been cancelled.{refund_note}")
