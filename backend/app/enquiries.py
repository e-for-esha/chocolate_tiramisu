from flask import Blueprint, jsonify

from . import notify
from .db import execute
from .ratelimit import rate_limited
from .validation import Fields, json_body

bp = Blueprint('enquiries', __name__, url_prefix='/api/enquiries')

TOPICS = (
    'Reservation or delivery',
    'Ingredients and allergens',
    'Gifting and bespoke orders',
    'Press and partnerships',
    'Something else',
)


@bp.post('')
@rate_limited(5, 600)
def create_enquiry():
    fields = Fields(json_body())
    name = fields.text('name', min_len=2, max_len=80)
    email = fields.email()
    topic = fields.choice('topic', TOPICS)
    message = fields.text('message', min_len=10, max_len=2000)
    fields.check()

    cur = execute('INSERT INTO enquiries (name, email, topic, message) VALUES (?, ?, ?, ?)',
                  (name, email, topic, message))
    notify.email(notify.atelier_email(), f'[{topic}] Message from {name}',
                 f'From: {name} <{email}>\n\n{message}')
    notify.email(email, 'We received your note',
                 f'Hello {name},\n\nThank you for writing to the atelier. We will reply within one working day.')
    return jsonify({'ok': True, 'id': cur.lastrowid}), 201
