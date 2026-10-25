"""Simulated email/SMS: messages are written to the outbox table, never sent."""
import logging

from .db import get_db
from .pricing import get_setting

logger = logging.getLogger(__name__)


def queue(channel, recipient, body, subject=''):
    db = get_db()
    db.execute('INSERT INTO outbox (channel, recipient, subject, body) VALUES (?, ?, ?, ?)',
               (channel, recipient, subject, body))
    db.commit()
    logger.info('[outbox] %s to %s: %s', channel, recipient, subject or body[:60])


def email(recipient, subject, body):
    queue('email', recipient, body, subject)


def sms(recipient, body):
    queue('sms', recipient, body)


def atelier_email():
    return get_setting('atelier_email')
