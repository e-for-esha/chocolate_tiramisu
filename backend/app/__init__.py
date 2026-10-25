import os
from pathlib import Path

from fastapi import Depends, FastAPI, Request
from starlette.middleware.sessions import SessionMiddleware

from . import db, errors
from .context import app_context, ctx
from .errors import error_response

BACKEND_DIR = Path(__file__).resolve().parent.parent


async def read_body(request: Request):
    # Views parse the body on demand with json_body(), like Flask's request.get_json(),
    # but sync views can't await it, so read it here first
    ctx().body = await request.body()


def _is_json(content_type):
    mimetype = content_type.split(';')[0].strip().lower()
    return mimetype == 'application/json' or (mimetype.startswith('application/') and mimetype.endswith('+json'))


def create_app(test_config=None):
    config = dict(
        SECRET_KEY=os.environ.get('SECRET_KEY', 'dev-only-change-me'),
        # The data source: sqlite:///relative.sqlite, sqlite:////absolute/path.sqlite,
        # or postgresql://user:password@host:5432/dbname (e.g. Neon or Supabase)
        DATABASE_URL=os.environ.get('DATABASE_URL', f"sqlite:///{BACKEND_DIR / 'instance' / 'tiramisu.sqlite'}"),
        # Demo mode returns simulated secrets (bKash OTP, reset links) so the
        # storefront can show them; there is no real email or SMS.
        DEMO_MODE=os.environ.get('DEMO_MODE', '1') == '1',
        SESSION_COOKIE_SECURE=os.environ.get('SESSION_COOKIE_SECURE') == '1',
        PERMANENT_SESSION_LIFETIME=60 * 60 * 24 * 30,
        # Where links in (simulated) emails point
        FRONTEND_URL=os.environ.get('FRONTEND_URL', 'http://localhost:3000'),
    )
    if test_config:
        config.update(test_config)

    app = FastAPI(title='Chocolate Tiramisu by Esha', dependencies=[Depends(read_body)])
    app.state.config = config
    db.init_app(app)
    errors.init_app(app)

    @app.middleware('http')
    async def request_context(request, call_next):
        with app_context(app, request):
            # Cross-site forms cannot send application/json without a CORS preflight,
            # so requiring it on writes blocks CSRF without tokens.
            # The custom header does the same for body-less writes.
            if request.method in ('POST', 'PUT', 'PATCH', 'DELETE') and request.url.path.startswith('/api/'):
                if request.headers.get('X-Requested-With') != 'fetch':
                    return error_response('Missing X-Requested-With header.', 400, 'bad_request')
                if int(request.headers.get('Content-Length') or 0) and not _is_json(request.headers.get('Content-Type', '')):
                    return error_response('Send the request body as JSON.', 415, 'unsupported_media_type')
            return await call_next(request)

    # Added last so it wraps the middleware above: the session is ready before the context is
    app.add_middleware(
        SessionMiddleware,
        secret_key=config['SECRET_KEY'],
        max_age=config['PERMANENT_SESSION_LIFETIME'],
        same_site='lax',
        https_only=config['SESSION_COOKIE_SECURE'],
    )

    from . import account, admin, auth, cart, catalog, delivery, enquiries, orders, payments
    app.include_router(account.router)
    app.include_router(admin.router)
    app.include_router(auth.router)
    app.include_router(catalog.router)
    app.include_router(cart.router)
    app.include_router(delivery.router)
    app.include_router(enquiries.router)
    app.include_router(orders.router)
    app.include_router(payments.router)

    @app.get('/api/health')
    def health():
        return {'status': 'ok'}

    return app
