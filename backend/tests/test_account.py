from tests.base import ApiTestCase

PROFILE = {
    'name': 'Demo Customer',
    'phone': '017 1234-5678',
    'city': 'Roma (Via dei Condotti)',
    'address': {'recipientName': 'Rina', 'zoneId': 'uttara', 'windowId': 'evening',
                'street': 'House 7, Road 3, Sector 4', 'instructions': 'Call on arrival'},
}


class AccountTests(ApiTestCase):
    def test_requires_sign_in(self):
        self.assertEqual(self.patch('/api/me', PROFILE).status_code, 401)
        self.assertEqual(self.get('/api/wishlist').status_code, 401)

    def test_update_profile_and_address(self):
        self.sign_in()
        user = self.patch('/api/me', PROFILE).get_json()['user']
        self.assertEqual(user['phone'], '01712345678')
        self.assertEqual(user['address']['zoneId'], 'uttara')
        self.assertEqual(self.get('/api/auth/me').get_json()['user']['address']['street'], 'House 7, Road 3, Sector 4')

    def test_profile_validation(self):
        self.sign_in()
        res = self.patch('/api/me', {**PROFILE, 'phone': '12345', 'address': {'zoneId': 'mars'}})
        self.assertEqual(res.status_code, 422)
        self.assertEqual(set(res.get_json()['error']['fields']), {'phone', 'address.zoneId'})

    def test_wishlist_add_list_remove(self):
        self.sign_in()
        self.post('/api/wishlist', {'productId': 'classic-milanese'})
        items = self.post('/api/wishlist', {'productId': 'classic-milanese'}).get_json()['items']
        self.assertEqual([p['id'] for p in items], ['classic-milanese'])
        self.assertEqual(self.post('/api/wishlist', {'productId': 'nope'}).status_code, 404)
        self.assertEqual(self.delete('/api/wishlist/classic-milanese').get_json()['items'], [])
