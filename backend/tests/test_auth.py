from tests.base import ApiTestCase

NEW_USER = {'name': 'Nadia Rahman', 'email': 'Nadia@Example.com', 'password': 'Sweet#Tooth9',
            'city': 'Milano (Via Monte Napoleone)'}


class AuthTests(ApiTestCase):
    def test_signup_signs_in_and_normalizes_email(self):
        res = self.post('/api/auth/signup', NEW_USER)
        self.assertEqual(res.status_code, 201)
        user = res.get_json()['user']
        self.assertEqual((user['email'], user['role']), ('nadia@example.com', 'customer'))
        self.assertEqual(self.get('/api/auth/me').get_json()['user']['id'], user['id'])

    def test_signup_validates_fields_and_password_rules(self):
        res = self.post('/api/auth/signup', {'name': 'N', 'email': 'nope', 'password': 'weakpass'})
        self.assertEqual(res.status_code, 422)
        fields = res.get_json()['error']['fields']
        self.assertEqual(set(fields), {'name', 'email', 'password'})
        self.assertIn('an uppercase letter', fields['password'])

    def test_duplicate_email(self):
        self.post('/api/auth/signup', NEW_USER)
        res = self.post('/api/auth/signup', {**NEW_USER, 'email': 'nadia@example.com'})
        self.assertEqual(res.status_code, 409)

    def test_signin_signout(self):
        self.assertEqual(self.sign_in()['email'], 'customer@esha.local')
        self.post('/api/auth/signout')
        self.assertIsNone(self.get('/api/auth/me').get_json()['user'])

    def test_wrong_password_is_generic(self):
        for email in ('customer@esha.local', 'nobody@esha.local'):
            res = self.post('/api/auth/signin', {'email': email, 'password': 'Wrong#Pass1'})
            self.assertEqual(res.status_code, 401)
            self.assertEqual(res.get_json()['error']['code'], 'invalid_credentials')

    def test_signin_is_rate_limited(self):
        for _ in range(10):
            self.post('/api/auth/signin', {'email': 'x@y.co', 'password': 'nope'})
        self.assertEqual(self.post('/api/auth/signin', {'email': 'x@y.co', 'password': 'nope'}).status_code, 429)

    def test_guest_cart_merges_into_account(self):
        self.post('/api/cart/items', {'productId': 'classic-milanese', 'quantity': 2})
        self.sign_in()
        cart = self.get('/api/cart').get_json()['cart']
        self.assertEqual(cart['items'][0]['quantity'], 2)
        # same product again as a guest in a new browser, then sign in there
        other = self.app.test_client()
        other.post('/api/cart/items', json={'productId': 'classic-milanese', 'quantity': 1},
                   headers={'X-Requested-With': 'fetch'})
        other.post('/api/auth/signin', json={'email': 'customer@esha.local', 'password': 'Customer@1234'},
                   headers={'X-Requested-With': 'fetch'})
        self.assertEqual(other.get('/api/cart').get_json()['cart']['items'][0]['quantity'], 3)

    def test_password_reset_flow(self):
        res = self.post('/api/auth/password/forgot', {'email': 'customer@esha.local'}).get_json()
        token = res['demoResetToken']
        with self.app.app_context():
            from app.db import query_one
            mail = query_one("SELECT * FROM outbox WHERE subject = 'Reset your password'")
            self.assertIn(token, mail['body'])

        self.assertEqual(self.post('/api/auth/password/reset', {'token': token, 'password': 'weak'}).status_code, 422)
        res = self.post('/api/auth/password/reset', {'token': token, 'password': 'Fresh#Start2'})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(self.post('/api/auth/password/reset', {'token': token, 'password': 'Again#Start3'}).status_code, 400)
        self.sign_in(password='Fresh#Start2')

    def test_forgot_does_not_reveal_unknown_emails(self):
        res = self.post('/api/auth/password/forgot', {'email': 'ghost@esha.local'})
        self.assertEqual(res.get_json(), {'ok': True})
