from datetime import timedelta

from tests.base import ApiTestCase
from tests.test_orders import checkout


class BkashTests(ApiTestCase):
    def start(self):
        self.post('/api/cart/items', {'productId': 'classic-milanese', 'quantity': 1})
        data = self.post('/api/orders', checkout(paymentMethod='bKash')).get_json()
        return data['payment']['id'], data['order']['number']

    def walk_to_pin(self, wallet='01712345678'):
        pid, number = self.start()
        res = self.post(f'/api/payments/{pid}/wallet', {'wallet': wallet}).get_json()
        self.assertEqual(res['payment']['step'], 'otp')
        self.assertEqual(res['payment']['walletMasked'], wallet[:3] + '*****' + wallet[-3:])
        self.post(f'/api/payments/{pid}/otp', {'otp': res['demoOtp']})
        return pid, number

    def test_successful_payment_confirms_the_order(self):
        pid, number = self.walk_to_pin()
        data = self.post(f'/api/payments/{pid}/confirm', {'pin': '12345'}).get_json()
        self.assertEqual(data['payment']['step'], 'paid')
        self.assertRegex(data['payment']['trxId'], r'^TRX[A-Z0-9]{10}$')
        self.assertEqual((data['order']['status'], data['order']['paymentStatus']), ('confirmed', 'paid'))
        self.assertEqual(data['order']['trxId'], data['payment']['trxId'])
        self.assertEqual(self.get('/api/cart').get_json()['cart']['items'], [])
        with self.app.app_context():
            from app.db import query_one
            row = query_one('SELECT otp, wallet_last FROM payments WHERE id = ?', (pid,))
            self.assertEqual((row['otp'], row['wallet_last']), (None, None))
            self.assertIsNotNone(query_one("SELECT 1 FROM outbox WHERE channel = 'sms'"))

    def test_fail_wallet_marks_payment_failed_and_keeps_tray(self):
        pid, number = self.walk_to_pin('01700000000')
        data = self.post(f'/api/payments/{pid}/confirm', {'pin': '12345'}).get_json()
        self.assertEqual(data['payment']['step'], 'failed')
        self.assertIn('Insufficient balance', data['payment']['failureReason'])
        self.assertEqual(data['order']['status'], 'payment_failed')
        self.assertEqual(len(self.get('/api/cart').get_json()['cart']['items']), 1)

    def test_wrong_otp_three_times_fails(self):
        pid, _ = self.start()
        self.post(f'/api/payments/{pid}/wallet', {'wallet': '01812345678'})
        self.assertEqual(self.post(f'/api/payments/{pid}/otp', {'otp': '000000'}).status_code, 422)
        self.assertEqual(self.post(f'/api/payments/{pid}/otp', {'otp': '000001'}).status_code, 422)
        self.assertEqual(self.post(f'/api/payments/{pid}/otp', {'otp': '000002'}).status_code, 409)
        self.assertEqual(self.get(f'/api/payments/{pid}').get_json()['payment']['step'], 'failed')

    def test_steps_must_follow_in_order_and_inputs_are_checked(self):
        pid, _ = self.start()
        self.assertEqual(self.post(f'/api/payments/{pid}/confirm', {'pin': '12345'}).status_code, 409)
        self.assertEqual(self.post(f'/api/payments/{pid}/wallet', {'wallet': '0171234'}).status_code, 422)

    def test_expired_session_fails_and_releases_slot(self):
        pid, number = self.start()
        with self.app.app_context():
            from app.db import execute
            execute("UPDATE payments SET expires_at = datetime('now', '-1 second') WHERE id = ?", (pid,))
        res = self.post(f'/api/payments/{pid}/wallet', {'wallet': '01712345678'})
        self.assertEqual(res.status_code, 409)
        order = self.get(f'/api/orders/{number}').get_json()['order']
        self.assertEqual(order['status'], 'payment_failed')

    def test_customer_can_cancel_payment(self):
        pid, number = self.start()
        data = self.post(f'/api/payments/{pid}/cancel').get_json()
        self.assertEqual(data['order']['status'], 'payment_failed')

    def test_other_browsers_cannot_touch_the_payment(self):
        pid, _ = self.start()
        stranger = self.app.test_client()
        self.assertEqual(stranger.get(f'/api/payments/{pid}').status_code, 404)
