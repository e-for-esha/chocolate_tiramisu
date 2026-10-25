"""Tiny in-memory rate limiter for sign-in style endpoints (single-process dev server)."""
import time
from collections import defaultdict, deque

from fastapi import Request

from .context import ctx
from .errors import ApiError

_hits = defaultdict(deque)


def rate_limited(max_calls, per_seconds):
    """Route dependency: dependencies=[Depends(rate_limited(10, 300))]. Each call gets its own bucket."""
    def check(request: Request):
        if ctx().config.get('RATE_LIMIT', True):
            key = (check, request.client.host if request.client else None)
            now = time.monotonic()
            hits = _hits[key]
            while hits and now - hits[0] > per_seconds:
                hits.popleft()
            if len(hits) >= max_calls:
                raise ApiError('Too many attempts. Please wait a few minutes and try again.', 429, 'rate_limited')
            hits.append(now)
    return check


def reset_rate_limits():
    _hits.clear()
