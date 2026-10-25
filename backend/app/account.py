from fastapi import APIRouter, Depends

from .auth import serialize_user
from .catalog import get_active_product, serialize_product
from .db import execute, query_all, query_one
from .errors import ApiError
from .identity import current_user, login_required
from .validation import Fields, json_body

router = APIRouter(prefix='/api', tags=['account'], dependencies=[Depends(login_required)])


@router.patch('/me')
def update_profile():
    data = json_body()
    fields = Fields(data)
    name = fields.text('name', min_len=2, max_len=80)
    phone = fields.phone(required=False)
    city = fields.text('city', required=False, max_len=80)

    address = data.get('address') or {}
    if not isinstance(address, dict):
        raise ApiError('Address must be an object.', 422, 'validation_failed')
    addr = Fields(address)
    recipient = addr.text('recipientName', required=False, max_len=80)
    street = addr.text('street', required=False, max_len=200)
    instructions = addr.text('instructions', required=False, max_len=300)
    zone_id = addr.text('zoneId', required=False, max_len=40)
    window_id = addr.text('windowId', required=False, max_len=40)
    if zone_id and not query_one('SELECT 1 FROM delivery_zones WHERE id = ?', (zone_id,)):
        addr.errors['zoneId'] = 'Choose a delivery zone.'
    if window_id and not query_one('SELECT 1 FROM time_windows WHERE id = ?', (window_id,)):
        addr.errors['windowId'] = 'Choose a time window.'
    fields.errors.update({f'address.{k}': v for k, v in addr.errors.items()})
    fields.check()

    user = current_user()
    execute(
        """UPDATE users SET name = ?, phone = ?, city = ?, address_recipient = ?, address_zone_id = ?,
             address_window_id = ?, address_street = ?, address_instructions = ? WHERE id = ?""",
        (name, phone, city, recipient, zone_id, window_id, street, instructions, user['id']))
    return {'user': serialize_user(query_one('SELECT * FROM users WHERE id = ?', (user['id'],)))}


@router.get('/wishlist')
def get_wishlist():
    rows = query_all(
        """SELECT p.* FROM wishlist w JOIN products p ON p.id = w.product_id
           WHERE w.user_id = ? AND p.is_active = 1 ORDER BY w.created_at""",
        (current_user()['id'],))
    return {'items': [serialize_product(r) for r in rows]}


@router.post('/wishlist')
def add_to_wishlist():
    product = get_active_product(json_body().get('productId'))
    execute('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?) ON CONFLICT DO NOTHING',
            (current_user()['id'], product['id']))
    return get_wishlist()


@router.delete('/wishlist/{product_id}')
def remove_from_wishlist(product_id: str):
    execute('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?', (current_user()['id'], product_id))
    return get_wishlist()
