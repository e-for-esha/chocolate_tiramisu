import os
import tempfile
import unittest

from app import create_app
from app.db import init_db
from app.ratelimit import reset_rate_limits


class ApiTestCase(unittest.TestCase):
    """Fresh seeded database per test, plus JSON helpers that send the CSRF header."""

    def setUp(self):
        fd, self.db_path = tempfile.mkstemp(suffix='.sqlite')
        os.close(fd)
        self.app = create_app({'TESTING': True, 'DATABASE': self.db_path, 'SECRET_KEY': 'test'})
        with self.app.app_context():
            init_db()
        self.client = self.app.test_client()
        reset_rate_limits()

    def tearDown(self):
        os.unlink(self.db_path)

    def get(self, path):
        return self.client.get(path)

    def _write(self, method, path, body=None):
        kwargs = {'headers': {'X-Requested-With': 'fetch'}}
        if body is not None:
            kwargs['json'] = body
        return getattr(self.client, method)(path, **kwargs)

    def post(self, path, body=None):
        return self._write('post', path, body)

    def put(self, path, body=None):
        return self._write('put', path, body)

    def patch(self, path, body=None):
        return self._write('patch', path, body)

    def delete(self, path, body=None):
        return self._write('delete', path, body)

    def sign_in(self, email='customer@esha.local', password='Customer@1234'):
        res = self.post('/api/auth/signin', {'email': email, 'password': password})
        self.assertEqual(res.status_code, 200, res.get_json())
        return res.get_json()['user']
