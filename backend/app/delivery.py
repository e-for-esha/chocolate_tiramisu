from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter

from .context import ctx
from .db import query_all, query_one
from .errors import ApiError
from .pricing import get_setting

router = APIRouter(prefix='/api/delivery', tags=['delivery'])

# Bangladesh has no daylight saving, so a fixed offset avoids needing tzdata
DHAKA = timezone(timedelta(hours=6))

# Orders in these states no longer hold a delivery slot
RELEASED_STATUSES = ('payment_failed', 'cancelled')


def today_dhaka():
    return datetime.now(DHAKA).date()


def date_range():
    """Deliveries start tomorrow and can be booked max_days_ahead out."""
    today = today_dhaka()
    return today + timedelta(days=1), today + timedelta(days=get_setting('max_days_ahead', int))


def parse_date(value):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ApiError('Use a date like 2026-11-02.', 422, 'invalid_date', {'deliveryDate': 'Choose a valid date.'})


def serialize_zone(row):
    return {'id': row['id'], 'name': row['name'], 'service': row['service'],
            'feeBdt': row['fee_bdt'], 'feeUsd': row['fee_usd']}


def get_zone(zone_id):
    zone = query_one('SELECT * FROM delivery_zones WHERE id = ?', (zone_id,))
    if zone is None:
        raise ApiError('Choose a delivery zone from the list.', 422, 'invalid_zone', {'zone': 'Choose a delivery zone.'})
    return zone


def slot_availability(day, sweep=True):
    """Capacity and bookings for each time window on one date."""
    if sweep:
        from .payments import expire_stale_payments
        expire_stale_payments()

    first, last = date_range()
    iso = day.isoformat()
    day_blocked = query_one(
        'SELECT 1 FROM slot_overrides WHERE date = ? AND window_id IS NULL AND blocked = 1', (iso,)) is not None
    out_of_range = not (first <= day <= last)

    slots = []
    for window in query_all('SELECT * FROM time_windows ORDER BY sort_order'):
        override = query_one('SELECT * FROM slot_overrides WHERE date = ? AND window_id = ?', (iso, window['id']))
        capacity = override['capacity'] if override and override['capacity'] is not None else window['capacity']
        blocked = day_blocked or bool(override and override['blocked'])
        booked = query_one(
            f"""SELECT COUNT(*) AS n FROM orders
                WHERE delivery_date = ? AND window_id = ? AND status NOT IN ({','.join('?' * len(RELEASED_STATUSES))})""",
            (iso, window['id'], *RELEASED_STATUSES))['n']
        reason = None
        if out_of_range:
            reason = 'Choose a date between tomorrow and two weeks from today.'
        elif blocked:
            reason = 'The kitchen is closed for this slot.'
        elif booked >= capacity:
            reason = 'This time window is fully booked.'
        slots.append({
            'id': window['id'], 'label': window['label'], 'subtext': window['subtext'],
            'capacity': capacity, 'booked': booked, 'available': reason is None, 'reason': reason,
        })
    return slots


def check_slot(day, window_id, sweep=True):
    """Raise unless the window on that day can take one more order. Returns the window row."""
    window = query_one('SELECT * FROM time_windows WHERE id = ?', (window_id,))
    if window is None:
        raise ApiError('Choose a time window.', 422, 'invalid_window', {'timeWindow': 'Choose a time window.'})
    slot = next(s for s in slot_availability(day, sweep) if s['id'] == window_id)
    if not slot['available']:
        field = 'deliveryDate' if 'date' in slot['reason'] else 'timeWindow'
        raise ApiError(slot['reason'], 409, 'slot_unavailable', {field: slot['reason']})
    return window


@router.get('/zones')
def zones():
    rows = query_all('SELECT * FROM delivery_zones ORDER BY sort_order')
    return {'zones': [serialize_zone(r) for r in rows]}


@router.get('/windows')
def windows():
    rows = query_all('SELECT * FROM time_windows ORDER BY sort_order')
    return {'windows': [{'id': r['id'], 'label': r['label'], 'subtext': r['subtext']} for r in rows]}


@router.get('/dates')
def dates():
    first, last = date_range()
    blocked = [r['date'] for r in query_all(
        'SELECT date FROM slot_overrides WHERE window_id IS NULL AND blocked = 1 AND date BETWEEN ? AND ?',
        (first.isoformat(), last.isoformat()))]
    return {'min': first.isoformat(), 'max': last.isoformat(), 'blocked': blocked}


@router.get('/slots')
def slots():
    day = parse_date(ctx().request.query_params.get('date'))
    return {'date': day.isoformat(), 'slots': slot_availability(day)}
