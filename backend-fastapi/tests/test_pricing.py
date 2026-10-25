from app.context import app_context
from app.pricing import compute_totals, percent_of
from tests.base import ApiTestCase


class PricingTests(ApiTestCase):
    def totals(self, lines, voucher=None):
        with app_context(self.app):
            return compute_totals(lines, voucher)

    def test_percent_rounds_half_up_like_the_storefront(self):
        self.assertEqual(percent_of(38, 10), 4)    # 3.8
        self.assertEqual(percent_of(25, 10), 3)    # 2.5 -> 3, not banker's 2
        self.assertEqual(percent_of(1650, 10), 165)

    def test_fixed_discount_never_exceeds_subtotal(self):
        t = self.totals([{'price_bdt': 300, 'price_usd': 7, 'quantity': 1}], 'ESHA2025')
        self.assertEqual((t['discountBdt'], t['discountUsd']), (300, 7))
        self.assertEqual(t['totalBdt'], 480)  # only the delivery fee is left

    def test_free_delivery_exactly_at_threshold(self):
        t = self.totals([{'price_bdt': 3500, 'price_usd': 79, 'quantity': 1}])
        self.assertTrue(t['isFreeDelivery'])
        self.assertEqual((t['shippingBdt'], t['progressPercent'], t['amountAwayBdt']), (0, 100, 0))
        t = self.totals([{'price_bdt': 3499, 'price_usd': 79, 'quantity': 1}])
        self.assertFalse(t['isFreeDelivery'])

    def test_unknown_voucher_reports_error_without_discount(self):
        t = self.totals([{'price_bdt': 1000, 'price_usd': 20, 'quantity': 2}], 'NOPE')
        self.assertEqual((t['discountBdt'], t['subtotalBdt']), (0, 2000))
        self.assertIsNotNone(t['voucherError'])
