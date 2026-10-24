from tests.base import ApiTestCase

BOX = {
    'size': 4,
    'slots': ['Classic Ethiopian Espresso', '72% Venezuelan Dark Cacao',
              'Piedmont Hazelnut Praline', 'Madagascar Vanilla Decaf'],
    'ribbon': '#fed0bd',
    'waxSeal': True,
    'cardMessage': 'Happy birthday',
}


class CartTests(ApiTestCase):
    def add(self, product_id='classic-milanese', quantity=1):
        return self.post('/api/cart/items', {'productId': product_id, 'quantity': quantity})

    def test_empty_cart(self):
        cart = self.get('/api/cart').get_json()['cart']
        self.assertEqual(cart['items'], [])
        self.assertEqual(cart['totals']['totalBdt'], 0)
        self.assertEqual(cart['totals']['shippingBdt'], 0)

    def test_add_merges_same_product_and_charges_zone_fee(self):
        self.add()
        cart = self.add(quantity=1).get_json()['cart']
        self.assertEqual(len(cart['items']), 1)
        self.assertEqual(cart['items'][0]['quantity'], 2)
        totals = cart['totals']
        self.assertEqual(totals['subtotalBdt'], 3300)
        self.assertEqual(totals['shippingBdt'], 480)
        self.assertEqual(totals['totalBdt'], 3780)
        self.assertEqual(totals['amountAwayBdt'], 200)

    def test_zone_fee_and_free_delivery_threshold(self):
        self.add()
        totals = self.get('/api/cart?zone=uttara').get_json()['cart']['totals']
        self.assertEqual(totals['shippingBdt'], 680)
        self.assertEqual(totals['shippingUsd'], 7)
        self.add('grand-keepsake')  # ৳3,500 pushes it over the threshold
        totals = self.get('/api/cart?zone=uttara').get_json()['cart']['totals']
        self.assertTrue(totals['isFreeDelivery'])
        self.assertEqual(totals['shippingBdt'], 0)

    def test_update_and_remove_lines(self):
        item_id = self.add().get_json()['cart']['items'][0]['id']
        cart = self.patch(f'/api/cart/items/{item_id}', {'quantity': 3}).get_json()['cart']
        self.assertEqual(cart['items'][0]['quantity'], 3)
        cart = self.patch(f'/api/cart/items/{item_id}', {'quantity': 0}).get_json()['cart']
        self.assertEqual(cart['items'], [])
        self.assertEqual(self.delete(f'/api/cart/items/{item_id}').status_code, 404)

    def test_quantity_limits(self):
        self.assertEqual(self.add(quantity=21).status_code, 422)
        self.add(quantity=20)
        self.assertEqual(self.add().status_code, 422)

    def test_unknown_product(self):
        self.assertEqual(self.add('nope').status_code, 404)

    def test_custom_box_is_priced_and_kept_separate(self):
        self.post('/api/cart/items', {'box': BOX})
        cart = self.post('/api/cart/items', {'box': {**BOX, 'size': 6, 'slots': BOX['slots'] + [
            'Smoked Sea Salt Caramel', 'Spiced Sicilian Marsala']}}).get_json()['cart']
        self.assertEqual(len(cart['items']), 2)
        self.assertEqual(cart['items'][0]['boxConfig']['cardMessage'], 'Happy birthday')
        self.assertEqual(cart['totals']['subtotalBdt'], 1370 + 1980)
        self.assertEqual(cart['totals']['subtotalUsd'], 35 + 50)

    def test_invalid_box_rejected(self):
        bad = [{**BOX, 'size': 5}, {**BOX, 'slots': BOX['slots'][:3]}, {**BOX, 'slots': ['Pizza'] * 4},
               {**BOX, 'ribbon': '#000000'}, {**BOX, 'cardMessage': 'x' * 251}]
        for box in bad:
            self.assertEqual(self.post('/api/cart/items', {'box': box}).status_code, 422, box)

    def test_percent_and_fixed_vouchers(self):
        self.add()  # ৳1,650 / $38
        totals = self.post('/api/cart/voucher', {'code': 'welcome10'}).get_json()['cart']['totals']
        self.assertEqual((totals['discountBdt'], totals['discountUsd']), (165, 4))
        self.assertEqual(totals['voucherCode'], 'WELCOME10')
        totals = self.post('/api/cart/voucher', {'code': 'ESHA2025'}).get_json()['cart']['totals']
        self.assertEqual((totals['discountBdt'], totals['discountUsd']), (400, 10))
        totals = self.delete('/api/cart/voucher').get_json()['cart']['totals']
        self.assertEqual(totals['discountBdt'], 0)

    def test_invalid_and_limited_vouchers(self):
        self.add()
        res = self.post('/api/cart/voucher', {'code': 'FREEBIE'})
        self.assertEqual(res.status_code, 422)
        self.assertEqual(res.get_json()['error']['code'], 'invalid_voucher')
        with self.app.app_context():
            from app.db import execute
            execute("UPDATE vouchers SET min_subtotal_bdt = 5000 WHERE code = 'WELCOME10'")
        self.assertEqual(self.post('/api/cart/voucher', {'code': 'WELCOME10'}).status_code, 422)

    def test_gift_note_and_ribbon(self):
        cart = self.put('/api/cart/gift', {'giftNote': '  Enjoy! ', 'ribbonColor': '#f3bd7b'}).get_json()['cart']
        self.assertEqual((cart['giftNote'], cart['ribbonColor']), ('Enjoy!', '#f3bd7b'))
        self.assertEqual(self.put('/api/cart/gift', {'giftNote': 'x', 'ribbonColor': 'red'}).status_code, 422)

    def test_carts_are_per_browser(self):
        self.add()
        other = self.app.test_client()
        self.assertEqual(other.get('/api/cart').get_json()['cart']['items'], [])
