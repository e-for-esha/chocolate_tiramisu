from app.context import app_context
from tests.base import ApiTestCase

NOTE = {'name': 'Rina', 'email': 'rina@example.com', 'topic': 'Ingredients and allergens',
        'message': 'Is the vanilla decaf tin nut-free?'}


class EnquiryTests(ApiTestCase):
    def test_stores_enquiry_and_emails_both_sides(self):
        self.assertEqual(self.post('/api/enquiries', NOTE).status_code, 201)
        with app_context(self.app):
            from app.db import query_all
            self.assertEqual(len(query_all('SELECT * FROM enquiries')), 1)
            recipients = {r['recipient'] for r in query_all('SELECT recipient FROM outbox')}
            self.assertEqual(recipients, {'projectbyesha@gmail.com', 'rina@example.com'})

    def test_validation(self):
        res = self.post('/api/enquiries', {**NOTE, 'topic': 'Spam', 'message': 'hi'})
        self.assertEqual(res.status_code, 422)
        self.assertEqual(set(res.json()['error']['fields']), {'topic', 'message'})
