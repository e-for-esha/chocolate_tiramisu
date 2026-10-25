"""Small request-body helpers so every endpoint validates the same way."""
import json
import re

from .context import ctx
from .errors import ApiError

EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')
BD_PHONE_RE = re.compile(r'^(\+?88)?01[3-9]\d{8}$')


def json_body():
    # The body was read up front (see read_body in __init__), so views can parse it on demand
    try:
        data = json.loads(ctx().body) if ctx().body else None
    except ValueError:
        data = None
    if not isinstance(data, dict):
        raise ApiError('Expected a JSON object.', 400, 'invalid_json')
    return data


class Fields:
    """Collects per-field errors, then raises them together."""

    def __init__(self, data):
        self.data = data
        self.errors = {}

    def text(self, name, required=True, min_len=0, max_len=500, default=''):
        value = self.data.get(name, default)
        if value is None:
            value = ''
        if not isinstance(value, str):
            self.errors[name] = 'Must be text.'
            return ''
        value = value.strip()
        if required and not value:
            self.errors[name] = 'This field is required.'
        elif value and len(value) < min_len:
            self.errors[name] = f'Use at least {min_len} characters.'
        elif len(value) > max_len:
            self.errors[name] = f'Use at most {max_len} characters.'
        return value

    def email(self, name='email'):
        value = self.text(name, max_len=254).lower()
        if value and name not in self.errors and not EMAIL_RE.match(value):
            self.errors[name] = 'Enter a valid email address.'
        return value

    def phone(self, name='phone', required=True):
        value = re.sub(r'[\s-]', '', self.text(name, required=required, max_len=20))
        if value and name not in self.errors and not BD_PHONE_RE.match(value):
            self.errors[name] = 'Enter a Bangladeshi mobile number, e.g. 01712345678.'
        return value

    def integer(self, name, min_value=None, max_value=None, required=True):
        value = self.data.get(name)
        if value is None and not required:
            return None
        if isinstance(value, bool) or not isinstance(value, int):
            self.errors[name] = 'Must be a whole number.'
            return 0
        if (min_value is not None and value < min_value) or (max_value is not None and value > max_value):
            self.errors[name] = f'Must be between {min_value} and {max_value}.'
        return value

    def choice(self, name, options, required=True):
        value = self.data.get(name)
        if value is None and not required:
            return None
        if value not in options:
            self.errors[name] = 'Choose one of the listed options.'
        return value

    def check(self):
        if self.errors:
            raise ApiError('Please correct the highlighted fields.', 422, 'validation_failed', self.errors)


PASSWORD_RULES = [
    (lambda p: len(p) >= 8, '8+ characters'),
    (lambda p: re.search(r'[a-z]', p), 'a lowercase letter'),
    (lambda p: re.search(r'[A-Z]', p), 'an uppercase letter'),
    (lambda p: re.search(r'\d', p), 'a number'),
    (lambda p: re.search(r'[^A-Za-z0-9]', p), 'a symbol'),
]


def password_problems(password):
    return [label for rule, label in PASSWORD_RULES if not rule(password)]
