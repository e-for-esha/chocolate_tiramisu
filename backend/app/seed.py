"""Demo data: the storefront catalog, box options, zones, vouchers and two accounts."""
import json
import os
from pathlib import Path

from werkzeug.security import generate_password_hash

SEED_DIR = Path(__file__).with_name('seed_data')

# Shown on the Home and Menu pages
FEATURED_PRODUCTS = ['classic-milanese', 'piedmont-hazelnut']

BOX_SIZES = [
    (4, 'Milanese Quartet (4 Tins)', '4 individual 200g artisanal cups. Ideal for intimate dinners.', 1370, 35),
    (6, 'Grand Tasting (6 Tins)', 'Complete flight covering every flavor profile and seasonal reserve.', 1980, 50),
]

BOX_FLAVORS = [
    ('Classic Ethiopian Espresso', 'Bergamot & dark cocoa crema', '#241913'),
    ('72% Venezuelan Dark Cacao', 'Single-origin bitter sweet crisps', '#1b1c1a'),
    ('Piedmont Hazelnut Praline', 'Toasted gianduja crunch', '#785748'),
    ('Madagascar Vanilla Decaf', 'Whipped Tahitian bean cream', '#d6c3b8'),
    ('Smoked Sea Salt Caramel', 'Warm amber ribbons & sea fleur', '#f3bd7b'),
    ('Spiced Sicilian Marsala', 'Vintage barrel aged reduction', '#5e4032'),
]

RIBBONS = [('#241913', 'Espresso'), ('#fed0bd', 'Raw Linen'), ('#f3bd7b', 'Caramel')]

VOUCHERS = [
    ('WELCOME10', 'percent', 10, 0, 0),
    ('ESHA2025', 'fixed', 0, 400, 10),
]

ZONES = [
    ('gulshan-banani', 'Gulshan / Banani', 'Chilled Express', 480, 5),
    ('dhanmondi-lalmatia', 'Dhanmondi / Lalmatia', 'Chilled Express', 480, 5),
    ('baridhara', 'Baridhara Diplomatic Zone', 'Priority Chilled', 580, 6),
    ('uttara', 'Uttara Sector 1-13', 'Chilled Van', 680, 7),
]

TIME_WINDOWS = [
    ('morning', 'Morning Batch (10:00 AM - 1:00 PM)', 'Fresh from dawn baking', 20),
    ('afternoon', 'Afternoon Batch (2:00 PM - 5:00 PM)', 'Post-meridian cold dispatch', 20),
    ('evening', 'Evening Chilled Dispatch (6:00 PM - 9:00 PM)', 'Dinner salon service', 15),
]

SETTINGS = {
    'free_delivery_threshold_bdt': '3500',
    'free_delivery_threshold_usd': '85',
    'max_days_ahead': '14',
    'atelier_email': 'projectbyesha@gmail.com',
}

# Demo logins (documented in the README). Override with env vars if you like.
DEMO_USERS = [
    ('Atelier Admin', 'admin@esha.local', os.environ.get('ADMIN_PASSWORD', 'Admin@1234'), 'admin'),
    ('Demo Customer', 'customer@esha.local', os.environ.get('CUSTOMER_PASSWORD', 'Customer@1234'), 'customer'),
]


def seed(db):
    """Insert demo data. Safe to run on an existing database: existing rows are kept (ON CONFLICT DO NOTHING)."""
    products = json.loads((SEED_DIR / 'products.json').read_text())
    db.executemany(
        """INSERT INTO products
           (id, name, edition, category, description, weight, portion, flavor_notes, dietary,
            badge, badge_type, image_url, price_bdt, price_usd, rating, reviews, is_featured, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING""",
        [(
            p['id'], p['name'], p['edition'], p['category'], p['description'], p['weight'], p['portion'],
            json.dumps(p['flavor_notes']), json.dumps(p['dietary']), p['badge'], p['badge_type'],
            p['image_url'], p['price_bdt'], p['price_usd'], p['rating'], p['reviews'],
            int(p['id'] in FEATURED_PRODUCTS), p['sort_order'],
        ) for p in products],
    )
    db.executemany('INSERT INTO box_sizes VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING', BOX_SIZES)
    db.executemany(
        'INSERT INTO box_flavors (name, note, color, sort_order) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING',
        [(*flavor, i) for i, flavor in enumerate(BOX_FLAVORS)],
    )
    db.executemany('INSERT INTO ribbons VALUES (?, ?) ON CONFLICT DO NOTHING', RIBBONS)
    db.executemany(
        'INSERT INTO vouchers (code, type, percent, amount_bdt, amount_usd) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
        VOUCHERS,
    )
    db.executemany(
        'INSERT INTO delivery_zones (id, name, service, fee_bdt, fee_usd, sort_order) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
        [(*zone, i) for i, zone in enumerate(ZONES)],
    )
    db.executemany(
        'INSERT INTO time_windows (id, label, subtext, capacity, sort_order) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
        [(*window, i) for i, window in enumerate(TIME_WINDOWS)],
    )
    db.executemany('INSERT INTO settings VALUES (?, ?) ON CONFLICT DO NOTHING', SETTINGS.items())
    db.executemany(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING',
        [(name, email, generate_password_hash(password), role) for name, email, password, role in DEMO_USERS],
    )
