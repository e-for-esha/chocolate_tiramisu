"""Tiny in-memory rate limiter for sign-in style endpoints (single-process dev server)."""
import time
from collections import defaultdict, deque
from functools import wraps

from flask import current_app, request

from .errors import ApiError

_hits = defaultdict(deque)


def rate_limited(max_calls, per_seconds):
    def decorator(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            if current_app.config.get('RATE_LIMIT', True):
                key = (view.__name__, request.remote_addr)
                now = time.monotonic()
                hits = _hits[key]
                while hits and now - hits[0] > per_seconds:
                    hits.popleft()
                if len(hits) >= max_calls:
                    raise ApiError('Too many attempts. Please wait a few minutes and try again.', 429, 'rate_limited')
                hits.append(now)
            return view(*args, **kwargs)
        return wrapped
    return decorator


def reset_rate_limits():
    _hits.clear()
