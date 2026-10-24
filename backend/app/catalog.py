import json
import math

from flask import Blueprint, jsonify, request

from .db import query_all, query_one
from .errors import ApiError

bp = Blueprint('catalog', __name__, url_prefix='/api')

CATEGORIES = ('tins', 'cakes', 'flights')
PORTIONS = ('individual', 'shareable', 'ceremonial')
DIETARY = ('decaf', 'gluten-friendly', 'alcohol-free')
# Budget bands in taka, matching the Menu filter
BUDGETS = {
    'under1400': (0, 1399),
    '1400to2800': (1400, 2800),
    'over2800': (2801, None),
}
SORTS = {
    'featured': lambda p: p['sort_order'],
    'price-asc': lambda p: (p['price_bdt'], p['sort_order']),
    'price-desc': lambda p: (-p['price_bdt'], p['sort_order']),
    'rating': lambda p: (-p['rating'], p['sort_order']),
}
MAX_PAGE_SIZE = 48


def serialize_product(row):
    return {
        'id': row['id'],
        'name': row['name'],
        'edition': row['edition'],
        'category': row['category'],
        'description': row['description'],
        'weight': row['weight'],
        'portion': row['portion'],
        'flavorNotes': json.loads(row['flavor_notes']),
        'dietary': json.loads(row['dietary']),
        'badge': row['badge'],
        'badgeType': row['badge_type'],
        'image': row['image_url'],
        'priceBdt': row['price_bdt'],
        'priceUsd': row['price_usd'],
        'rating': row['rating'],
        'reviews': row['reviews'],
        'isFeatured': bool(row['is_featured']),
        'isActive': bool(row['is_active']),
    }


def get_active_product(product_id):
    row = query_one('SELECT * FROM products WHERE id = ? AND is_active = 1', (product_id,))
    if row is None:
        raise ApiError('That product is not available.', 404, 'product_not_found')
    return row


def _list_arg(name):
    """Accepts ?x=a,b and ?x=a&x=b."""
    values = []
    for raw in request.args.getlist(name):
        values.extend(v.strip() for v in raw.split(',') if v.strip())
    return values


def _int_arg(name, default, minimum, maximum):
    try:
        value = int(request.args.get(name, default))
    except ValueError:
        raise ApiError(f'"{name}" must be a number.', 400, 'invalid_query')
    return max(minimum, min(maximum, value))


@bp.get('/products')
def list_products():
    q = request.args.get('q', '').strip().lower()
    category = request.args.get('category', 'all')
    portion = request.args.get('portion', 'all')
    budget = request.args.get('budget', 'all')
    sort = request.args.get('sort', 'featured')
    flavors = _list_arg('flavors')
    dietary = _list_arg('dietary')
    page_size = _int_arg('pageSize', 12, 1, MAX_PAGE_SIZE)

    if category != 'all' and category not in CATEGORIES:
        raise ApiError('Unknown category.', 400, 'invalid_query')
    if portion != 'all' and portion not in PORTIONS:
        raise ApiError('Unknown portion.', 400, 'invalid_query')
    if budget != 'all' and budget not in BUDGETS:
        raise ApiError('Unknown budget band.', 400, 'invalid_query')
    if sort not in SORTS:
        raise ApiError('Unknown sort order.', 400, 'invalid_query')
    if any(d not in DIETARY for d in dietary):
        raise ApiError('Unknown dietary tag.', 400, 'invalid_query')

    products = []
    for row in query_all('SELECT * FROM products WHERE is_active = 1'):
        notes = json.loads(row['flavor_notes'])
        tags = json.loads(row['dietary'])
        if q and q not in row['name'].lower() and q not in row['description'].lower() \
                and not any(q in note.lower() for note in notes):
            continue
        if category != 'all' and row['category'] != category:
            continue
        if portion != 'all' and row['portion'] != portion:
            continue
        if budget != 'all':
            low, high = BUDGETS[budget]
            if row['price_bdt'] < low or (high is not None and row['price_bdt'] > high):
                continue
        # any selected flavor matches; every selected dietary tag must match
        if flavors and not any(f in notes for f in flavors):
            continue
        if dietary and not all(d in tags for d in dietary):
            continue
        products.append(row)

    products.sort(key=SORTS[sort])
    total = len(products)
    page_count = max(1, math.ceil(total / page_size))
    page = _int_arg('page', 1, 1, page_count)
    start = (page - 1) * page_size

    return jsonify({
        'items': [serialize_product(p) for p in products[start:start + page_size]],
        'page': page,
        'pageSize': page_size,
        'pageCount': page_count,
        'total': total,
    })


@bp.get('/products/featured')
def featured_products():
    rows = query_all('SELECT * FROM products WHERE is_active = 1 AND is_featured = 1 ORDER BY sort_order')
    return jsonify({'items': [serialize_product(r) for r in rows]})


@bp.get('/products/<product_id>')
def product_detail(product_id):
    return jsonify({'product': serialize_product(get_active_product(product_id))})


@bp.get('/box/options')
def box_options():
    return jsonify({
        'sizes': [
            {'size': r['size'], 'name': r['name'], 'description': r['description'],
             'priceBdt': r['price_bdt'], 'priceUsd': r['price_usd']}
            for r in query_all('SELECT * FROM box_sizes ORDER BY size')
        ],
        'flavors': [
            {'name': r['name'], 'note': r['note'], 'color': r['color']}
            for r in query_all('SELECT * FROM box_flavors ORDER BY sort_order')
        ],
        'ribbons': [
            {'color': r['color'], 'name': r['name']}
            for r in query_all('SELECT * FROM ribbons')
        ],
    })
