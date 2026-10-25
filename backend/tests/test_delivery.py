from datetime import timedelta

from app.context import app_context
from app.delivery import today_dhaka
from tests.base import ApiTestCase


def insert_order(app, day, window='morning', status='confirmed', number='ESH-000001'):
    with app_context(app):
        from app.db import execute
        execute(
            """INSERT INTO orders (number, session_token, email, phone, recipient_name, zone_id, zone_name, address,
                 delivery_date, window_id, window_label, subtotal_bdt, subtotal_usd, delivery_fee_bdt,
                 delivery_fee_usd, total_bdt, total_usd, payment_method, payment_status, status)
               VALUES (?, 's', 'a@b.co', '01712345678', 'A', 'uttara', 'Uttara', 'House 1', ?, ?, 'Morning',
                 100, 1, 0, 0, 100, 1, 'COD', 'due_on_delivery', ?)""",
            (number, day, window, status))


class DeliveryTests(ApiTestCase):
    def setUp(self):
        super().setUp()
        self.tomorrow = (today_dhaka() + timedelta(days=1)).isoformat()

    def slots(self, day):
        return {s['id']: s for s in self.get(f'/api/delivery/slots?date={day}').json()['slots']}

    def test_zones_and_dates(self):
        zones = self.get('/api/delivery/zones').json()['zones']
        self.assertEqual([z['id'] for z in zones][:2], ['gulshan-banani', 'dhanmondi-lalmatia'])
        dates = self.get('/api/delivery/dates').json()
        self.assertEqual(dates['min'], self.tomorrow)
        self.assertEqual(dates['max'], (today_dhaka() + timedelta(days=14)).isoformat())

    def test_windows(self):
        windows = self.get('/api/delivery/windows').json()['windows']
        self.assertEqual([w['id'] for w in windows], ['morning', 'afternoon', 'evening'])

    def test_slots_open_tomorrow_but_not_today_or_too_far(self):
        self.assertTrue(all(s['available'] for s in self.slots(self.tomorrow).values()))
        self.assertFalse(any(s['available'] for s in self.slots(today_dhaka().isoformat()).values()))
        far = (today_dhaka() + timedelta(days=15)).isoformat()
        self.assertFalse(any(s['available'] for s in self.slots(far).values()))

    def test_capacity_counts_live_orders_only(self):
        with app_context(self.app):
            from app.db import execute
            execute("UPDATE time_windows SET capacity = 2 WHERE id = 'morning'")
        insert_order(self.app, self.tomorrow, number='ESH-000001')
        insert_order(self.app, self.tomorrow, status='cancelled', number='ESH-000002')
        self.assertTrue(self.slots(self.tomorrow)['morning']['available'])
        insert_order(self.app, self.tomorrow, number='ESH-000003')
        morning = self.slots(self.tomorrow)['morning']
        self.assertEqual(morning['booked'], 2)
        self.assertFalse(morning['available'])
        self.assertTrue(self.slots(self.tomorrow)['evening']['available'])

    def test_blocked_day_and_window_override(self):
        with app_context(self.app):
            from app.db import execute
            execute('INSERT INTO slot_overrides (date, window_id, blocked) VALUES (?, NULL, 1)', (self.tomorrow,))
        self.assertFalse(any(s['available'] for s in self.slots(self.tomorrow).values()))
        self.assertIn(self.tomorrow, self.get('/api/delivery/dates').json()['blocked'])

    def test_bad_date(self):
        self.assertEqual(self.get('/api/delivery/slots?date=tomorrow').status_code, 422)
