from datetime import timedelta

from app.delivery import today_dhaka
from tests.base import ApiTestCase


def checkout(**overrides):
    body = {
        'email': 'guest@example.com', 'phone': '01712345678', 'recipientName': 'Rina Akter',
        'zone': 'uttara', 'address': 'House 7, Road 3, Sector 4', 'instructions': '',
        'deliveryDate': (today_dhaka() + timedelta(days=2)).isoformat(),
        'timeWindow': 'morning', 'paymentMethod': 'COD',
    }
    body.update(overrides)
    return body


class OrderTests(ApiTestCase):
    def fill_cart(self):
        self.post('/api/cart/items', {'productId': 'classic-milanese', 'quantity': 1})
        self.put('/api/cart/gift', {'giftNote': 'For Mum', 'ribbonColor': '#f3bd7b'})
        self.post('/api/cart/voucher', {'code': 'WELCOME10'})

    def test_cod_order_is_confirmed_and_clears_the_tray(self):
        self.fill_cart()
        res = self.post('/api/orders', checkout())
        self.assertEqual(res.status_code, 201, res.get_json())
        order = res.get_json()['order']
        self.assertRegex(order['number'], r'^ESH-\d{6}$')
        self.assertEqual((order['status'], order['paymentStatus']), ('confirmed', 'due_on_delivery'))
        self.assertEqual([e['status'] for e in order['events']], ['placed', 'confirmed'])
        self.assertEqual(order['giftNote'], 'For Mum')
        self.assertEqual(order['voucher'], 'WELCOME10')
        # 1650 - 165 + 680 (Uttara)
        self.assertEqual(order['totals']['totalBdt'], 2165)
        self.assertIsNone(res.get_json()['payment'])

        cart = self.get('/api/cart').get_json()['cart']
        self.assertEqual((cart['items'], cart['giftNote'], cart['voucherCode']), ([], '', None))
        with self.app.app_context():
            from app.db import query_one
            self.assertEqual(query_one("SELECT used_count FROM vouchers WHERE code='WELCOME10'")['used_count'], 1)
            self.assertIsNotNone(query_one("SELECT 1 FROM outbox WHERE recipient = 'guest@example.com'"))

    def test_bkash_order_waits_for_payment_and_keeps_the_tray(self):
        self.fill_cart()
        data = self.post('/api/orders', checkout(paymentMethod='bKash')).get_json()
        self.assertEqual((data['order']['status'], data['order']['paymentStatus']), ('placed', 'pending'))
        self.assertEqual(data['payment']['secondsLeft'], 120)
        self.assertEqual(len(self.get('/api/cart').get_json()['cart']['items']), 1)

    def test_validation_and_empty_tray(self):
        res = self.post('/api/orders', checkout(email='x', phone='123', paymentMethod='Card'))
        self.assertEqual(res.status_code, 422)
        self.assertEqual(set(res.get_json()['error']['fields']), {'email', 'phone', 'paymentMethod'})
        self.assertEqual(self.post('/api/orders', checkout()).get_json()['error']['code'], 'cart_empty')

    def test_slot_rules(self):
        self.fill_cart()
        today = today_dhaka().isoformat()
        res = self.post('/api/orders', checkout(deliveryDate=today))
        self.assertEqual(res.status_code, 409)
        self.assertIn('deliveryDate', res.get_json()['error']['fields'])
        with self.app.app_context():
            from app.db import execute
            execute("UPDATE time_windows SET capacity = 1 WHERE id = 'morning'")
        self.assertEqual(self.post('/api/orders', checkout()).status_code, 201)
        self.fill_cart()
        res = self.post('/api/orders', checkout())
        self.assertEqual(res.status_code, 409)
        self.assertEqual(res.get_json()['error']['code'], 'slot_unavailable')

    def test_history_detail_and_tracking(self):
        self.sign_in()
        self.fill_cart()
        number = self.post('/api/orders', checkout(email='customer@esha.local')).get_json()['order']['number']
        self.assertEqual([o['number'] for o in self.get('/api/orders').get_json()['orders']], [number])
        self.assertEqual(self.get(f'/api/orders/{number}').status_code, 200)

        stranger = self.app.test_client()
        self.assertEqual(stranger.get(f'/api/orders/{number}').status_code, 404)
        res = stranger.get(f'/api/orders/track?number={number.lower()}&email=Customer@esha.local')
        self.assertEqual(res.get_json()['order']['number'], number)
        self.assertEqual(stranger.get(f'/api/orders/track?number={number}&email=other@x.co').status_code, 404)

    def test_guest_sees_own_order_in_same_browser(self):
        self.fill_cart()
        number = self.post('/api/orders', checkout()).get_json()['order']['number']
        self.assertEqual(self.get(f'/api/orders/{number}').status_code, 200)

    def test_cancel_until_production(self):
        self.fill_cart()
        number = self.post('/api/orders', checkout()).get_json()['order']['number']
        order = self.post(f'/api/orders/{number}/cancel').get_json()['order']
        self.assertEqual(order['status'], 'cancelled')
        self.assertEqual(self.post(f'/api/orders/{number}/cancel').status_code, 409)
