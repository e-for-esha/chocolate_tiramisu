import json

from fastapi import APIRouter

from .catalog import get_active_product
from .context import ctx
from .db import execute, get_db, insert, query_all, query_one, utc_now
from .errors import ApiError
from .identity import current_user
from .pricing import compute_totals, find_voucher, voucher_problem
from .validation import Fields, json_body

router = APIRouter(prefix='/api/cart', tags=['cart'])

MAX_LINE_QUANTITY = 20
BOX_IMAGE = ('https://lh3.googleusercontent.com/aida-public/AB6AXuBJ7WdztIeHaC9RePnkPQi9E59oz7eXL-Xp90Y1cLrtgi4Ms48U7pI7'
             'Y2haSacEHaQZ7skBwbpcIMj102UYcMQXbipXwGglTe0Oe6q31QdKGRu7Gruf_vw2XI6X71quMrS17OFoGAwZtYyOjTH4Rlql6MfWoLhQm'
             'zX_V5xzF9btWryP9-dZdzwA0X1iLQIPg7SbkTCjVzEjvoKEoCfkcCELW4Ok2p4cPUjoLRSductNdZBcFlagSNarGw')


# --- cart lookup -----------------------------------------------------------

def _find_cart(create=False):
    user = current_user()
    if user:
        cart = query_one('SELECT * FROM carts WHERE user_id = ?', (user['id'],))
        if cart is None and create:
            cart_id = insert('INSERT INTO carts (user_id) VALUES (?)', (user['id'],))
            cart = query_one('SELECT * FROM carts WHERE id = ?', (cart_id,))
        return cart

    session = ctx().session
    cart_id = session.get('cart_id')
    cart = query_one('SELECT * FROM carts WHERE id = ? AND user_id IS NULL', (cart_id,)) if cart_id else None
    if cart is None and create:
        cart_id = insert('INSERT INTO carts DEFAULT VALUES')
        session['cart_id'] = cart_id
        cart = query_one('SELECT * FROM carts WHERE id = ?', (cart_id,))
    return cart


def merge_guest_cart_into(user_id):
    """On sign-in, move the guest tray into the account's cart."""
    guest_id = ctx().session.pop('cart_id', None)
    if not guest_id:
        return
    guest = query_one('SELECT * FROM carts WHERE id = ? AND user_id IS NULL', (guest_id,))
    if guest is None:
        return
    db = get_db()
    target = query_one('SELECT * FROM carts WHERE user_id = ?', (user_id,))
    if target is None:
        db.execute('UPDATE carts SET user_id = ? WHERE id = ?', (user_id, guest_id))
        db.commit()
        return
    for item in query_all('SELECT * FROM cart_items WHERE cart_id = ?', (guest_id,)):
        existing = item['product_id'] and query_one(
            'SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?', (target['id'], item['product_id']))
        if existing:
            db.execute('UPDATE cart_items SET quantity = ? WHERE id = ?',
                       (min(MAX_LINE_QUANTITY, existing['quantity'] + item['quantity']), existing['id']))
        else:
            db.execute('UPDATE cart_items SET cart_id = ? WHERE id = ?', (target['id'], item['id']))
    if guest['gift_note'] and not target['gift_note']:
        db.execute('UPDATE carts SET gift_note = ?, ribbon_color = ? WHERE id = ?',
                   (guest['gift_note'], guest['ribbon_color'], target['id']))
    if guest['voucher_code'] and not target['voucher_code']:
        db.execute('UPDATE carts SET voucher_code = ? WHERE id = ?', (guest['voucher_code'], target['id']))
    db.execute('DELETE FROM carts WHERE id = ?', (guest_id,))
    db.commit()


# --- lines and serialization ----------------------------------------------

def cart_lines(cart):
    """Cart items with current prices. Products that went inactive are dropped."""
    if cart is None:
        return []
    lines = []
    sizes = {r['size']: r for r in query_all('SELECT * FROM box_sizes')}
    for item in query_all('SELECT * FROM cart_items WHERE cart_id = ? ORDER BY id', (cart['id'],)):
        if item['box_config']:
            box = json.loads(item['box_config'])
            size = sizes.get(box['size'])
            if size is None:
                continue
            lines.append({
                'id': item['id'], 'product_id': None, 'name': f"Bespoke {box['size']}-Piece Tasting Box",
                'edition': 'Custom Curation', 'subtitle': f"{box['size'] * 200}g • Hand-Tied",
                'image': BOX_IMAGE, 'price_bdt': size['price_bdt'], 'price_usd': size['price_usd'],
                'quantity': item['quantity'], 'box_config': box,
            })
        else:
            product = query_one('SELECT * FROM products WHERE id = ? AND is_active = 1', (item['product_id'],))
            if product is None:
                continue
            lines.append({
                'id': item['id'], 'product_id': product['id'], 'name': product['name'],
                'edition': product['edition'], 'subtitle': f"{product['weight']} • Artisanal Reserve",
                'image': product['image_url'], 'price_bdt': product['price_bdt'], 'price_usd': product['price_usd'],
                'quantity': item['quantity'], 'box_config': None,
            })
    return lines


def zone_from_request():
    zone_id = ctx().request.query_params.get('zone')
    if not zone_id:
        return None
    zone = query_one('SELECT * FROM delivery_zones WHERE id = ?', (zone_id,))
    if zone is None:
        raise ApiError('Unknown delivery zone.', 400, 'invalid_zone')
    return zone


def serialize_cart(cart, zone=None):
    lines = cart_lines(cart)
    totals = compute_totals(lines, cart['voucher_code'] if cart else None, zone)
    return {
        'items': [{
            'id': line['id'], 'productId': line['product_id'], 'name': line['name'],
            'edition': line['edition'], 'subtitle': line['subtitle'], 'image': line['image'],
            'priceBdt': line['price_bdt'], 'priceUsd': line['price_usd'], 'quantity': line['quantity'],
            'boxConfig': line['box_config'],
        } for line in lines],
        'giftNote': cart['gift_note'] if cart else '',
        'ribbonColor': cart['ribbon_color'] if cart else '#241913',
        'voucherCode': cart['voucher_code'] if cart else None,
        'totals': totals,
    }


def cart_response(cart=None):
    if cart is None:
        cart = _find_cart()
    else:
        cart = query_one('SELECT * FROM carts WHERE id = ?', (cart['id'],))
    return {'cart': serialize_cart(cart, zone_from_request())}


def _touch(cart):
    execute('UPDATE carts SET updated_at = ? WHERE id = ?', (utc_now(), cart['id']))


def _own_item(cart, item_id):
    item = cart and query_one('SELECT * FROM cart_items WHERE id = ? AND cart_id = ?', (item_id, cart['id']))
    if not item:
        raise ApiError('That item is not in your tray.', 404, 'item_not_found')
    return item


def validate_box(box):
    if not isinstance(box, dict):
        raise ApiError('Box details are missing.', 422, 'invalid_box')
    size = box.get('size')
    size = query_one('SELECT * FROM box_sizes WHERE size = ?', (size,)) \
        if isinstance(size, int) and not isinstance(size, bool) else None
    if size is None:
        raise ApiError('Choose a 4- or 6-piece box.', 422, 'invalid_box')
    slots = box.get('slots')
    flavors = {r['name'] for r in query_all('SELECT name FROM box_flavors')}
    if not isinstance(slots, list) or len(slots) != size['size'] or any(s not in flavors for s in slots):
        raise ApiError(f"Fill all {size['size']} slots with flavors from the list.", 422, 'invalid_box')
    ribbons = {r['color'] for r in query_all('SELECT color FROM ribbons')}
    if box.get('ribbon') not in ribbons:
        raise ApiError('Choose a ribbon from the list.', 422, 'invalid_box')
    message = box.get('cardMessage', '')
    if not isinstance(message, str) or len(message.strip()) > 250:
        raise ApiError('The card message can be at most 250 characters.', 422, 'invalid_box')
    return {
        'size': size['size'], 'slots': slots, 'ribbon': box['ribbon'],
        'waxSeal': bool(box.get('waxSeal')), 'cardMessage': message.strip(),
    }


# --- endpoints -------------------------------------------------------------

@router.get('')
def get_cart():
    return cart_response()


@router.post('/items', status_code=201)
def add_item():
    data = json_body()
    fields = Fields(data)
    quantity = fields.integer('quantity', 1, MAX_LINE_QUANTITY, required=False) or 1
    fields.check()

    if data.get('box') is not None:
        box = validate_box(data['box'])
        cart = _find_cart(create=True)
        execute('INSERT INTO cart_items (cart_id, box_config, quantity) VALUES (?, ?, ?)',
                (cart['id'], json.dumps(box), quantity))
    else:
        product = get_active_product(data.get('productId'))
        cart = _find_cart(create=True)
        existing = query_one('SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?',
                             (cart['id'], product['id']))
        if existing:
            if existing['quantity'] + quantity > MAX_LINE_QUANTITY:
                raise ApiError(f'You can order at most {MAX_LINE_QUANTITY} of one item.', 422, 'quantity_limit')
            execute('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', (quantity, existing['id']))
        else:
            execute('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)',
                    (cart['id'], product['id'], quantity))
    _touch(cart)
    return cart_response(cart)


@router.patch('/items/{item_id:int}')
def update_item(item_id: int):
    fields = Fields(json_body())
    quantity = fields.integer('quantity', 0, MAX_LINE_QUANTITY)
    fields.check()
    cart = _find_cart()
    item = _own_item(cart, item_id)
    if quantity == 0:
        execute('DELETE FROM cart_items WHERE id = ?', (item['id'],))
    else:
        execute('UPDATE cart_items SET quantity = ? WHERE id = ?', (quantity, item['id']))
    _touch(cart)
    return cart_response(cart)


@router.delete('/items/{item_id:int}')
def remove_item(item_id: int):
    cart = _find_cart()
    item = _own_item(cart, item_id)
    execute('DELETE FROM cart_items WHERE id = ?', (item['id'],))
    _touch(cart)
    return cart_response(cart)


@router.put('/gift')
def set_gift():
    data = json_body()
    fields = Fields(data)
    note = fields.text('giftNote', required=False, max_len=250)
    ribbons = [r['color'] for r in query_all('SELECT color FROM ribbons')]
    ribbon = fields.choice('ribbonColor', ribbons)
    fields.check()
    cart = _find_cart(create=True)
    execute('UPDATE carts SET gift_note = ?, ribbon_color = ? WHERE id = ?', (note, ribbon, cart['id']))
    return cart_response(cart)


@router.post('/voucher')
def apply_voucher():
    fields = Fields(json_body())
    code = fields.text('code', max_len=40).upper()
    fields.check()
    cart = _find_cart(create=True)
    subtotal = compute_totals(cart_lines(cart))['subtotalBdt']
    voucher = find_voucher(code)
    problem = voucher_problem(voucher, subtotal)
    if problem:
        raise ApiError(problem, 422, 'invalid_voucher', {'code': problem})
    execute('UPDATE carts SET voucher_code = ? WHERE id = ?', (voucher['code'], cart['id']))
    return cart_response(cart)


@router.delete('/voucher')
def remove_voucher():
    cart = _find_cart()
    if cart:
        execute('UPDATE carts SET voucher_code = NULL WHERE id = ?', (cart['id'],))
    return cart_response(cart)
