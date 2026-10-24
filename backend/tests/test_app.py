from tests.base import ApiTestCase


class AppTests(ApiTestCase):
    def test_health(self):
        self.assertEqual(self.get('/api/health').get_json(), {'status': 'ok'})

    def test_writes_need_fetch_header(self):
        res = self.client.post('/api/health', json={})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.get_json()['error']['code'], 'bad_request')

    def test_writes_need_json_body(self):
        res = self.client.post('/api/health', data='x=1', headers={'X-Requested-With': 'fetch',
                                                                    'Content-Type': 'application/x-www-form-urlencoded'})
        self.assertEqual(res.status_code, 415)

    def test_unknown_route_returns_json_error(self):
        res = self.get('/api/nope')
        self.assertEqual(res.status_code, 404)
        self.assertEqual(res.get_json()['error']['code'], 'not_found')
