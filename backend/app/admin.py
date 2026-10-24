import json
import re

from flask import Blueprint, jsonify, request

from . import notify
from .catalog import CATEGORIES, DIETARY, PORTIONS, serialize_product
from .db import execute, get_db, query_all, query_one
from .delivery import parse_date, serialize_zone, today_dhaka
from .errors import ApiError
from .identity import admin_required, current_user, staff_required
from .orders import cancel, serialize_order
from .pricing import get_setting
from .validation import Fields, json_body

bp = Blueprint('admin', __name__, url_prefix='/api/admin')

# Staff move orders forward one step at a time
NEXT_STATUS = {'confirmed': 'in_production', 'in_production': 'dispatched', 'dispatched': 'delivered'}
STATUS_MESSAGES = {
    'in_production': 'is being hand-crafted in our kitchen',
    'dispatched': 'is out for chilled delivery',
    'delivered': 'has been delivered. Enjoy within 72 hours',
}


def audit(action, detail=''):
    user = current_user()
    execute('INSERT INTO audit_log (user_id, action, detail) VALUES (?, ?, ?)',
            (user['id'] if user else None, action, detail))


def _order(number):
    order = query_one('SELECT * FROM orders WHERE number = ?', (number.upper(),))
    if order is None:
        raise ApiError('Order not found.', 404, 'order_not_found')
    return order


def _order_response(order_id):
    return jsonify({'order': serialize_order(query_one('SELECT * FROM orders WHERE id = ?', (order_id,)))})


# --- orders (staff) --------------------------------------------------------

@bp.get('/orders')
@staff_required
def list_orders():
    status = request.args.get('status', 'active')
    sql, params = 'SELECT * FROM orders WHERE 1 = 1', []
    if status == 'active':
        sql += " AND status NOT IN ('delivered', 'cancelled', 'payment_failed')"
    elif status != 'all':
        sql += ' AND status = ?'
        params.append(status)
    if request.args.get('date'):
        sql += ' AND delivery_date = ?'
        params.append(parse_date(request.args['date']).isoformat())
    rows = query_all(sql + ' ORDER BY delivery_date, window_id, id DESC', params)
    return jsonify({'orders': [serialize_order(r) for r in rows]})


@bp.post('/orders/<number>/status')
@staff_required
def advance_order(number):
    order = _order(number)
    target = json_body().get('status')
    if NEXT_STATUS.get(order['status']) != target:
        raise ApiError(f"An order that is {order['status']} cannot move to {target}.", 409, 'invalid_transition')
    db = get_db()
    db.execute('UPDATE orders SET status = ? WHERE id = ?', (target, order['id']))
    db.execute('INSERT INTO order_events (order_id, status, actor) VALUES (?, ?, ?)',
               (order['id'], target, current_user()['email']))
    db.commit()
    audit('order.status', f"{order['number']} -> {target}")
    message = f"Your reservation {order['number']} {STATUS_MESSAGES[target]}."
    notify.email(order['email'], f"Reservation {order['number']} update", message)
    if target in ('dispatched', 'delivered'):
        notify.sms(order['phone'], message)
    return _order_response(order['id'])


@bp.post('/orders/<number>/cod-paid')
@staff_required
def record_cash(number):
    order = _order(number)
    if order['payment_method'] != 'COD' or order['payment_status'] != 'due_on_delivery':
        raise ApiError('This order has no cash payment due.', 409, 'invalid_transition')
    if order['status'] != 'delivered':
        raise ApiError('Record cash after the order is delivered.', 409, 'invalid_transition')
    execute("UPDATE orders SET payment_status = 'paid' WHERE id = ?", (order['id'],))
    audit('order.cod_paid', order['number'])
    return _order_response(order['id'])


@bp.post('/orders/<number>/cancel')
@staff_required
def cancel_order(number):
    order = _order(number)
    if order['status'] not in ('placed', 'confirmed'):
        raise ApiError('Only orders not yet in production can be cancelled.', 409, 'not_cancellable')
    cancel(order, current_user()['email'], 'Cancelled by the atelier')
    audit('order.cancel', order['number'])
    return _order_response(order['id'])


# --- products (admin) ------------------------------------------------------

def _product_values(data, partial):
    """Validate product fields; with partial=True only the keys present are checked."""
    f = Fields(data)
    values = {}

    def want(key):
        return not partial or key in data

    text_fields = {'name': ('name', 2, 120, True), 'edition': ('edition', 0, 80, False),
                   'description': ('description', 0, 500, False), 'weight': ('weight', 0, 60, False),
                   'image': ('image_url', 0, 500, True), 'badge': ('badge', 0, 40, False)}
    for key, (column, min_len, max_len, required) in text_fields.items():
        if want(key):
            values[column] = f.text(key, required=required, min_len=min_len, max_len=max_len)
    if want('image') and values.get('image_url') and not values['image_url'].startswith(('https://', 'http://', '/')):
        f.errors['image'] = 'Use an http(s) image URL.'
    if want('category'):
        values['category'] = f.choice('category', CATEGORIES)
    if want('portion'):
        values['portion'] = f.choice('portion', PORTIONS)
    if want('badgeType'):
        values['badge_type'] = f.choice('badgeType', ('primary', 'secondary', 'tertiary', None), required=False)
    if want('priceBdt'):
        values['price_bdt'] = f.integer('priceBdt', 1, 100000)
    if want('priceUsd'):
        values['price_usd'] = f.integer('priceUsd', 1, 1000)
    for key, column in (('isFeatured', 'is_featured'), ('isActive', 'is_active')):
        if want(key):
            if not isinstance(data.get(key, False), bool):
                f.errors[key] = 'Must be true or false.'
            values[column] = int(bool(data.get(key, key == 'isActive')))
    for key, column, allowed in (('flavorNotes', 'flavor_notes', None), ('dietary', 'dietary', DIETARY)):
        if want(key):
            items = data.get(key, [])
            if not isinstance(items, list) or not all(isinstance(i, str) and 0 < len(i) <= 40 for i in items) \
                    or (allowed and any(i not in allowed for i in items)):
                f.errors[key] = 'Must be a list of short labels.' if not allowed else f"Use only: {', '.join(allowed)}."
            values[column] = json.dumps(items)
    f.check()
    return values


@bp.get('/products')
@admin_required
def admin_products():
    rows = query_all('SELECT * FROM products ORDER BY sort_order, name')
    return jsonify({'products': [serialize_product(r) for r in rows]})


@bp.post('/products')
@admin_required
def create_product():
    data = json_body()
    values = _product_values(data, partial=False)
    product_id = re.sub(r'[^a-z0-9]+', '-', values['name'].lower()).strip('-')
    if query_one('SELECT 1 FROM products WHERE id = ?', (product_id,)):
        raise ApiError('A product with this name already exists.', 409, 'duplicate', {'name': 'Name already used.'})
    values['id'] = product_id
    values['sort_order'] = query_one('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM products')['n']
    columns = ', '.join(values)
    execute(f'INSERT INTO products ({columns}) VALUES ({", ".join("?" * len(values))})', list(values.values()))
    audit('product.create', product_id)
    return jsonify({'product': serialize_product(query_one('SELECT * FROM products WHERE id = ?', (product_id,)))}), 201


@bp.patch('/products/<product_id>')
@admin_required
def update_product(product_id):
    if not query_one('SELECT 1 FROM products WHERE id = ?', (product_id,)):
        raise ApiError('Product not found.', 404, 'product_not_found')
    values = _product_values(json_body(), partial=True)
    if values:
        execute(f'UPDATE products SET {", ".join(f"{c} = ?" for c in values)} WHERE id = ?',
                [*values.values(), product_id])
        audit('product.update', f'{product_id}: {", ".join(values)}')
    return jsonify({'product': serialize_product(query_one('SELECT * FROM products WHERE id = ?', (product_id,)))})


# --- vouchers (admin) ------------------------------------------------------

def serialize_voucher(v):
    return {'code': v['code'], 'type': v['type'], 'percent': v['percent'], 'amountBdt': v['amount_bdt'],
            'amountUsd': v['amount_usd'], 'minSubtotalBdt': v['min_subtotal_bdt'], 'startsAt': v['starts_at'],
            'endsAt': v['ends_at'], 'maxUses': v['max_uses'], 'usedCount': v['used_count'],
            'isActive': bool(v['is_active'])}


def _voucher_values(data, partial, existing=None):
    f = Fields(data)
    values = {}
    if not partial or 'type' in data:
        values['type'] = f.choice('type', ('percent', 'fixed'))
    for key, column, low, high in (('percent', 'percent', 0, 100), ('amountBdt', 'amount_bdt', 0, 100000),
                                   ('amountUsd', 'amount_usd', 0, 1000), ('minSubtotalBdt', 'min_subtotal_bdt', 0, 1000000)):
        if not partial or key in data:
            values[column] = f.integer(key, low, high, required=False) or 0
    if not partial or 'maxUses' in data:
        values['max_uses'] = f.integer('maxUses', 1, 1000000, required=False)
    for key, column in (('startsAt', 'starts_at'), ('endsAt', 'ends_at')):
        if not partial or key in data:
            raw = data.get(key)
            values[column] = f"{parse_date(raw).isoformat()} {'00:00:00' if key == 'startsAt' else '23:59:59'}" if raw else None
    if 'isActive' in data:
        values['is_active'] = int(bool(data['isActive']))
    f.check()
    # Judge the voucher as it will be saved, not just the fields being changed
    merged = {**(dict(existing) if existing else {}), **values}
    kind = merged.get('type')
    if kind == 'percent' and not merged.get('percent'):
        raise ApiError('Set a percentage.', 422, 'validation_failed', {'percent': 'Set a percentage.'})
    if kind == 'fixed' and not (merged.get('amount_bdt') and merged.get('amount_usd')):
        raise ApiError('Set both amounts.', 422, 'validation_failed', {'amountBdt': 'Set both amounts.'})
    return values


@bp.get('/vouchers')
@admin_required
def list_vouchers():
    return jsonify({'vouchers': [serialize_voucher(v) for v in query_all('SELECT * FROM vouchers ORDER BY code')]})


@bp.post('/vouchers')
@admin_required
def create_voucher():
    data = json_body()
    f = Fields(data)
    code = f.text('code', min_len=3, max_len=20).upper()
    if code and not re.fullmatch(r'[A-Z0-9]+', code):
        f.errors['code'] = 'Use letters and numbers only.'
    f.check()
    if query_one('SELECT 1 FROM vouchers WHERE code = ?', (code,)):
        raise ApiError('That code already exists.', 409, 'duplicate', {'code': 'That code already exists.'})
    values = {'code': code, **_voucher_values(data, partial=False)}
    execute(f'INSERT INTO vouchers ({", ".join(values)}) VALUES ({", ".join("?" * len(values))})', list(values.values()))
    audit('voucher.create', code)
    return jsonify({'voucher': serialize_voucher(query_one('SELECT * FROM vouchers WHERE code = ?', (code,)))}), 201


@bp.patch('/vouchers/<code>')
@admin_required
def update_voucher(code):
    voucher = query_one('SELECT * FROM vouchers WHERE code = ?', (code,))
    if voucher is None:
        raise ApiError('Voucher not found.', 404, 'not_found')
    data = json_body()
    values = _voucher_values(data, partial=True, existing=voucher)
    if not values:
        return jsonify({'voucher': serialize_voucher(voucher)})
    execute(f'UPDATE vouchers SET {", ".join(f"{c} = ?" for c in values)} WHERE code = ?',
            [*values.values(), voucher['code']])
    audit('voucher.update', voucher['code'])
    return jsonify({'voucher': serialize_voucher(query_one('SELECT * FROM vouchers WHERE code = ?', (code,)))})


# --- delivery (admin) ------------------------------------------------------

@bp.get('/delivery')
@admin_required
def delivery_settings():
    return jsonify({
        'zones': [serialize_zone(z) for z in query_all('SELECT * FROM delivery_zones ORDER BY sort_order')],
        'windows': [{'id': w['id'], 'label': w['label'], 'capacity': w['capacity']}
                    for w in query_all('SELECT * FROM time_windows ORDER BY sort_order')],
        'overrides': [{'id': o['id'], 'date': o['date'], 'windowId': o['window_id'], 'capacity': o['capacity'],
                       'blocked': bool(o['blocked'])}
                      for o in query_all('SELECT * FROM slot_overrides WHERE date >= ? ORDER BY date',
                                         (today_dhaka().isoformat(),))],
        'freeDeliveryThresholdBdt': get_setting('free_delivery_threshold_bdt', int),
        'freeDeliveryThresholdUsd': get_setting('free_delivery_threshold_usd', int),
    })


@bp.patch('/zones/<zone_id>')
@admin_required
def update_zone(zone_id):
    if not query_one('SELECT 1 FROM delivery_zones WHERE id = ?', (zone_id,)):
        raise ApiError('Zone not found.', 404, 'not_found')
    f = Fields(json_body())
    fee_bdt = f.integer('feeBdt', 0, 10000)
    fee_usd = f.integer('feeUsd', 0, 100)
    f.check()
    execute('UPDATE delivery_zones SET fee_bdt = ?, fee_usd = ? WHERE id = ?', (fee_bdt, fee_usd, zone_id))
    audit('zone.update', f'{zone_id}: ৳{fee_bdt} / ${fee_usd}')
    return delivery_settings()


@bp.patch('/windows/<window_id>')
@admin_required
def update_window(window_id):
    if not query_one('SELECT 1 FROM time_windows WHERE id = ?', (window_id,)):
        raise ApiError('Time window not found.', 404, 'not_found')
    f = Fields(json_body())
    capacity = f.integer('capacity', 0, 500)
    f.check()
    execute('UPDATE time_windows SET capacity = ? WHERE id = ?', (capacity, window_id))
    audit('window.update', f'{window_id}: {capacity}')
    return delivery_settings()


@bp.put('/slots')
@admin_required
def set_slot_override():
    data = json_body()
    f = Fields(data)
    day = parse_date(data.get('date')).isoformat()
    window_id = data.get('windowId')
    if window_id is not None and not query_one('SELECT 1 FROM time_windows WHERE id = ?', (window_id,)):
        f.errors['windowId'] = 'Choose a time window, or none to block the whole day.'
    capacity = f.integer('capacity', 0, 500, required=False)
    blocked = bool(data.get('blocked'))
    f.check()
    db = get_db()
    if window_id is None:
        db.execute('DELETE FROM slot_overrides WHERE date = ? AND window_id IS NULL', (day,))
    else:
        db.execute('DELETE FROM slot_overrides WHERE date = ? AND window_id = ?', (day, window_id))
    db.execute('INSERT INTO slot_overrides (date, window_id, capacity, blocked) VALUES (?, ?, ?, ?)',
               (day, window_id, capacity, int(blocked)))
    db.commit()
    audit('slot.override', f'{day} {window_id or "all day"} capacity={capacity} blocked={blocked}')
    return delivery_settings()


@bp.delete('/slots/<int:override_id>')
@admin_required
def delete_slot_override(override_id):
    execute('DELETE FROM slot_overrides WHERE id = ?', (override_id,))
    audit('slot.override_removed', str(override_id))
    return delivery_settings()


@bp.patch('/settings')
@admin_required
def update_settings():
    f = Fields(json_body())
    threshold_bdt = f.integer('freeDeliveryThresholdBdt', 0, 1000000)
    threshold_usd = f.integer('freeDeliveryThresholdUsd', 0, 10000)
    f.check()
    db = get_db()
    db.execute("UPDATE settings SET value = ? WHERE key = 'free_delivery_threshold_bdt'", (str(threshold_bdt),))
    db.execute("UPDATE settings SET value = ? WHERE key = 'free_delivery_threshold_usd'", (str(threshold_usd),))
    db.commit()
    audit('settings.free_delivery', f'৳{threshold_bdt} / ${threshold_usd}')
    return delivery_settings()


# --- people, messages, audit (admin) --------------------------------------

@bp.get('/users')
@admin_required
def list_users():
    rows = query_all('SELECT id, name, email, role, created_at FROM users ORDER BY id')
    return jsonify({'users': [dict(r) for r in rows]})


@bp.patch('/users/<int:user_id>')
@admin_required
def update_user_role(user_id):
    f = Fields(json_body())
    role = f.choice('role', ('customer', 'staff', 'admin'))
    f.check()
    if user_id == current_user()['id']:
        raise ApiError('You cannot change your own role.', 409, 'forbidden')
    if not query_one('SELECT 1 FROM users WHERE id = ?', (user_id,)):
        raise ApiError('User not found.', 404, 'not_found')
    execute('UPDATE users SET role = ? WHERE id = ?', (role, user_id))
    audit('user.role', f'{user_id} -> {role}')
    return list_users()


@bp.get('/outbox')
@staff_required
def outbox():
    rows = query_all('SELECT * FROM outbox ORDER BY id DESC LIMIT 100')
    return jsonify({'messages': [dict(r) for r in rows]})


@bp.get('/enquiries')
@staff_required
def list_enquiries():
    rows = query_all('SELECT * FROM enquiries ORDER BY id DESC LIMIT 100')
    return jsonify({'enquiries': [dict(r) for r in rows]})


@bp.get('/audit')
@admin_required
def audit_log():
    rows = query_all(
        """SELECT a.*, u.email FROM audit_log a LEFT JOIN users u ON u.id = a.user_id
           ORDER BY a.id DESC LIMIT 100""")
    return jsonify({'entries': [dict(r) for r in rows]})
