"""Per-request state that Flask keeps in its globals (request, session, g, current_app).

Views and helpers reach it through ctx(), so they stay plain functions instead of passing
the request through every call. Sync views run in a worker thread with a copy of the
context, so they see the same Context object the middleware set up.
"""
from contextlib import contextmanager
from contextvars import ContextVar

_current = ContextVar('tiramisu_context')


class Context:
    def __init__(self, app, request=None):
        self.app = app
        self.request = request
        self.body = b''
        self.g = {}  # per-request cache: the db connection and the signed-in user

    @property
    def config(self):
        return self.app.state.config

    @property
    def session(self):
        return self.request.session


def ctx():
    return _current.get()


@contextmanager
def app_context(app, request=None):
    """Like Flask's app.app_context(): db helpers work inside it and the connection closes on exit."""
    from .db import close_db

    token = _current.set(Context(app, request))
    try:
        yield ctx()
    finally:
        close_db()
        _current.reset(token)
