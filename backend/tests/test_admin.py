from datetime import timedelta

from app.delivery import today_dhaka
from tests.base import ApiTestCase
from tests.test_orders import checkout


class AdminTests(ApiTestCase):
    def place_cod_order(self):
        guest = self.new_client()
        h = {'X-Requested-With': 'fetch'}
        guest.post('/api/cart/items', json={'productId': 'classic-milanese'}, headers=h)
        return guest.post('/api/orders', json=checkout(), headers=h).json()['order']['number']

    def sign_in_admin(self):
        return self.sign_in('admin@esha.local', 'Admin@1234')

    def test_customers_are_kept_out(self):
        self.assertEqual(self.get('/api/admin/orders').status_code, 401)
        self.sign_in()
        self.assertEqual(self.get('/api/admin/orders').status_code, 403)
        self.assertEqual(self.get('/api/admin/products').status_code, 403)

    def test_staff_can_set_any_working_status(self):
        number = self.place_cod_order()
        self.sign_in_admin()
        self.assertEqual(self.post(f'/api/admin/orders/{number}/status', {'status': 'confirmed'}).status_code, 409)
        self.assertEqual(self.post(f'/api/admin/orders/{number}/status', {'status': 'cancelled'}).status_code, 422)
        order = self.post(f'/api/admin/orders/{number}/status', {'status': 'delivered'}).json()['order']
        self.assertEqual(order['status'], 'delivered')
        order = self.post(f'/api/admin/orders/{number}/status', {'status': 'dispatched'}).json()['order']
        self.assertEqual(order['status'], 'dispatched')
        other = self.place_cod_order()
        self.post(f'/api/admin/orders/{other}/cancel')
        self.assertEqual(self.post(f'/api/admin/orders/{other}/status', {'status': 'delivered'}).status_code, 409)

    def test_order_moves_through_statuses_and_notifies(self):
        number = self.place_cod_order()
        self.sign_in_admin()
        self.assertEqual([o['number'] for o in self.get('/api/admin/orders').json()['orders']], [number])
        for status in ('in_production', 'dispatched', 'delivered'):
            order = self.post(f'/api/admin/orders/{number}/status', {'status': status}).json()['order']
            self.assertEqual(order['status'], status)
        self.assertEqual(order['events'][-1]['actor'], 'admin@esha.local')
        order = self.post(f'/api/admin/orders/{number}/cod-paid').json()['order']
        self.assertEqual(order['paymentStatus'], 'paid')
        self.assertEqual(self.get('/api/admin/orders').json()['orders'], [])
        outbox = self.get('/api/admin/outbox').json()['messages']
        self.assertTrue(any(m['channel'] == 'sms' and 'delivered' in m['body'] for m in outbox))
        self.assertTrue(any(e['action'] == 'order.status' for e in self.get('/api/admin/audit').json()['entries']))

    def test_staff_cancel_and_production_lock(self):
        number = self.place_cod_order()
        self.sign_in_admin()
        self.post(f'/api/admin/orders/{number}/status', {'status': 'in_production'})
        self.assertEqual(self.post(f'/api/admin/orders/{number}/cancel').status_code, 409)
        other = self.place_cod_order()
        self.assertEqual(self.post(f'/api/admin/orders/{other}/cancel').json()['order']['status'], 'cancelled')

    def test_product_create_update_and_deactivate(self):
        self.sign_in_admin()
        new = {'name': 'Pistachio Rose Tin', 'edition': 'Spring Edition', 'category': 'tins', 'portion': 'shareable',
               'description': 'Sicilian pistachio and rose.', 'weight': '500g', 'image': 'https://example.com/p.jpg',
               'priceBdt': 1900, 'priceUsd': 44, 'flavorNotes': ['Pistachio'], 'dietary': ['alcohol-free']}
        res = self.post('/api/admin/products', new)
        self.assertEqual(res.status_code, 201, res.json())
        self.assertEqual(res.json()['product']['id'], 'pistachio-rose-tin')
        self.assertEqual(self.get('/api/products/pistachio-rose-tin').status_code, 200)

        self.assertEqual(self.patch('/api/admin/products/pistachio-rose-tin', {'priceBdt': -5}).status_code, 422)
        product = self.patch('/api/admin/products/pistachio-rose-tin', {'priceBdt': 2000, 'isActive': False}).json()['product']
        self.assertEqual((product['priceBdt'], product['isActive']), (2000, False))
        self.assertEqual(self.get('/api/products/pistachio-rose-tin').status_code, 404)

    def test_vouchers(self):
        self.sign_in_admin()
        res = self.post('/api/admin/vouchers', {'code': 'eid15', 'type': 'percent', 'percent': 15, 'maxUses': 1})
        self.assertEqual(res.status_code, 201, res.json())
        self.assertEqual(self.post('/api/admin/vouchers', {'code': 'EID15', 'type': 'percent', 'percent': 5}).status_code, 409)
        self.patch('/api/admin/vouchers/EID15', {'isActive': False})
        self.post('/api/cart/items', {'productId': 'classic-milanese'})
        self.assertEqual(self.post('/api/cart/voucher', {'code': 'EID15'}).status_code, 422)

    def test_delivery_fees_capacity_and_overrides(self):
        self.sign_in_admin()
        self.patch('/api/admin/zones/uttara', {'feeBdt': 700, 'feeUsd': 8})
        self.assertEqual(self.get('/api/delivery/zones').json()['zones'][3]['feeBdt'], 700)
        day = (today_dhaka() + timedelta(days=3)).isoformat()
        self.put('/api/admin/slots', {'date': day, 'windowId': 'evening', 'blocked': True})
        slots = {s['id']: s for s in self.get(f'/api/delivery/slots?date={day}').json()['slots']}
        self.assertFalse(slots['evening']['available'])
        self.assertTrue(slots['morning']['available'])
        override_id = self.get('/api/admin/delivery').json()['overrides'][0]['id']
        self.delete(f'/api/admin/slots/{override_id}')
        slots = {s['id']: s for s in self.get(f'/api/delivery/slots?date={day}').json()['slots']}
        self.assertTrue(slots['evening']['available'])
        data = self.patch('/api/admin/settings', {'freeDeliveryThresholdBdt': 5000, 'freeDeliveryThresholdUsd': 120}).json()
        self.assertEqual(data['freeDeliveryThresholdBdt'], 5000)

    def test_roles(self):
        me = self.sign_in_admin()
        users = self.get('/api/admin/users').json()['users']
        customer = next(u for u in users if u['email'] == 'customer@esha.local')
        self.patch(f"/api/admin/users/{customer['id']}", {'role': 'staff'})
        self.assertEqual(self.patch(f"/api/admin/users/{me['id']}", {'role': 'customer'}).status_code, 409)
        self.post('/api/auth/signout')
        self.sign_in()
        self.assertEqual(self.get('/api/admin/orders').status_code, 200)
        self.assertEqual(self.get('/api/admin/products').status_code, 403)
