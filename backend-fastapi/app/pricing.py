"""Cart totals and voucher rules, shared by the cart and order creation."""
from datetime import datetime, timezone

from .db import query_one


def get_setting(key, cast=str):
    row = query_one('SELECT value FROM settings WHERE key = ?', (key,))
    return cast(row['value']) if row else None


def percent_of(amount, percent):
    # Round half up, like the storefront's Math.round
    return (amount * percent + 50) // 100


def voucher_problem(voucher, subtotal_bdt):
    """Why this voucher can't be used right now, or None if it can."""
    if voucher is None or not voucher['is_active']:
        return 'That voucher code is not valid.'
    now = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M:%S')
    if voucher['starts_at'] and now < voucher['starts_at']:
        return 'That voucher is not active yet.'
    if voucher['ends_at'] and now > voucher['ends_at']:
        return 'That voucher has expired.'
    if voucher['max_uses'] is not None and voucher['used_count'] >= voucher['max_uses']:
        return 'That voucher has been fully redeemed.'
    if subtotal_bdt < voucher['min_subtotal_bdt']:
        return f"Spend at least ৳{voucher['min_subtotal_bdt']:,} to use this voucher."
    return None


def find_voucher(code):
    return query_one('SELECT * FROM vouchers WHERE code = ?', ((code or '').strip(),))


def compute_totals(lines, voucher_code=None, zone=None):
    """lines: dicts with price_bdt, price_usd, quantity. zone: delivery_zones row or None (first zone)."""
    if zone is None:
        zone = query_one('SELECT * FROM delivery_zones ORDER BY sort_order LIMIT 1')
    threshold_bdt = get_setting('free_delivery_threshold_bdt', int)
    threshold_usd = get_setting('free_delivery_threshold_usd', int)

    items_count = sum(line['quantity'] for line in lines)
    subtotal_bdt = sum(line['price_bdt'] * line['quantity'] for line in lines)
    subtotal_usd = sum(line['price_usd'] * line['quantity'] for line in lines)

    discount_bdt = discount_usd = 0
    voucher_error = None
    applied_code = None
    if voucher_code:
        voucher = find_voucher(voucher_code)
        voucher_error = voucher_problem(voucher, subtotal_bdt)
        if voucher_error is None:
            applied_code = voucher['code']
            if voucher['type'] == 'percent':
                discount_bdt = percent_of(subtotal_bdt, voucher['percent'])
                discount_usd = percent_of(subtotal_usd, voucher['percent'])
            else:
                discount_bdt = min(voucher['amount_bdt'], subtotal_bdt)
                discount_usd = min(voucher['amount_usd'], subtotal_usd)

    is_free = items_count > 0 and subtotal_bdt >= threshold_bdt
    shipping_bdt = 0 if is_free or items_count == 0 else zone['fee_bdt']
    shipping_usd = 0 if is_free or items_count == 0 else zone['fee_usd']

    return {
        'itemsCount': items_count,
        'subtotalBdt': subtotal_bdt,
        'subtotalUsd': subtotal_usd,
        'discountBdt': discount_bdt,
        'discountUsd': discount_usd,
        'shippingBdt': shipping_bdt,
        'shippingUsd': shipping_usd,
        'totalBdt': max(0, subtotal_bdt - discount_bdt + shipping_bdt),
        'totalUsd': max(0, subtotal_usd - discount_usd + shipping_usd),
        'isFreeDelivery': is_free,
        'freeDeliveryThresholdBdt': threshold_bdt,
        'freeDeliveryThresholdUsd': threshold_usd,
        'amountAwayBdt': max(0, threshold_bdt - subtotal_bdt),
        'amountAwayUsd': max(0, threshold_usd - subtotal_usd),
        'progressPercent': min(100, int(subtotal_bdt * 100 / threshold_bdt + 0.5)) if threshold_bdt else 100,
        'zoneId': zone['id'],
        'voucherCode': applied_code,
        'voucherError': voucher_error,
    }
