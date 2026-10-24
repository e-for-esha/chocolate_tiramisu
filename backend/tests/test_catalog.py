from tests.base import ApiTestCase


class CatalogTests(ApiTestCase):
    def test_lists_first_page_of_twelve(self):
        data = self.get('/api/products').get_json()
        self.assertEqual(data['total'], 103)
        self.assertEqual(data['pageCount'], 9)
        self.assertEqual(len(data['items']), 12)
        self.assertEqual(data['items'][0]['id'], 'classic-milanese')

    def test_last_page_and_page_clamping(self):
        data = self.get('/api/products?page=99').get_json()
        self.assertEqual(data['page'], 9)
        self.assertEqual(len(data['items']), 103 - 8 * 12)

    def test_search_matches_name_description_or_flavor(self):
        data = self.get('/api/products?q=hazelnut&pageSize=48').get_json()
        self.assertTrue(data['total'] > 0)
        for p in data['items']:
            haystack = (p['name'] + p['description'] + ' '.join(p['flavorNotes'])).lower()
            self.assertIn('hazelnut', haystack)

    def test_filters_combine(self):
        data = self.get('/api/products?category=tins&portion=individual&dietary=decaf&pageSize=48').get_json()
        self.assertTrue(data['total'] > 0)
        for p in data['items']:
            self.assertEqual(p['category'], 'tins')
            self.assertEqual(p['portion'], 'individual')
            self.assertIn('decaf', p['dietary'])

    def test_flavors_match_any(self):
        data = self.get('/api/products?flavors=Marsala Wine,Vanilla Bean&pageSize=48').get_json()
        for p in data['items']:
            self.assertTrue({'Marsala Wine', 'Vanilla Bean'} & set(p['flavorNotes']))

    def test_budget_and_sort(self):
        data = self.get('/api/products?budget=under1400&sort=price-desc&pageSize=48').get_json()
        prices = [p['priceBdt'] for p in data['items']]
        self.assertTrue(all(price < 1400 for price in prices))
        self.assertEqual(prices, sorted(prices, reverse=True))

    def test_rejects_unknown_filter_values(self):
        self.assertEqual(self.get('/api/products?category=pies').status_code, 400)
        self.assertEqual(self.get('/api/products?sort=random').status_code, 400)

    def test_inactive_products_are_hidden(self):
        with self.app.app_context():
            from app.db import execute
            execute("UPDATE products SET is_active = 0 WHERE id = 'classic-milanese'")
        self.assertEqual(self.get('/api/products').get_json()['total'], 102)
        self.assertEqual(self.get('/api/products/classic-milanese').status_code, 404)

    def test_detail_featured_and_box_options(self):
        product = self.get('/api/products/piedmont-hazelnut').get_json()['product']
        self.assertEqual(product['priceBdt'], 1850)
        featured = self.get('/api/products/featured').get_json()['items']
        self.assertEqual([p['id'] for p in featured], ['classic-milanese', 'piedmont-hazelnut'])
        box = self.get('/api/box/options').get_json()
        self.assertEqual([s['size'] for s in box['sizes']], [4, 6])
        self.assertEqual(len(box['flavors']), 6)
        self.assertEqual(len(box['ribbons']), 3)
