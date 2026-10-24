import os
from pathlib import Path

from flask import Flask, jsonify, request

from . import db, errors
from .errors import error_response

BACKEND_DIR = Path(__file__).resolve().parent.parent


def create_app(test_config=None):
    app = Flask(__name__, instance_path=str(BACKEND_DIR / 'instance'))
    app.config.from_mapping(
        SECRET_KEY=os.environ.get('SECRET_KEY', 'dev-only-change-me'),
        DATABASE=str(BACKEND_DIR / 'instance' / 'tiramisu.sqlite'),
        # Demo mode returns simulated secrets (bKash OTP, reset links) so the
        # storefront can show them; there is no real email or SMS.
        DEMO_MODE=os.environ.get('DEMO_MODE', '1') == '1',
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE='Lax',
        SESSION_COOKIE_SECURE=os.environ.get('SESSION_COOKIE_SECURE') == '1',
        PERMANENT_SESSION_LIFETIME=60 * 60 * 24 * 30,
        # Where links in (simulated) emails point
        FRONTEND_URL=os.environ.get('FRONTEND_URL', 'http://localhost:3000'),
    )
    if test_config:
        app.config.update(test_config)

    app.json.sort_keys = False
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)

    db.init_app(app)
    errors.init_app(app)

    @app.before_request
    def require_json_for_writes():
        # Cross-site forms cannot send application/json without a CORS preflight,
        # so requiring it on writes blocks CSRF without tokens.
        # The custom header does the same for body-less writes.
        if request.method in ('POST', 'PUT', 'PATCH', 'DELETE') and request.path.startswith('/api/'):
            if request.headers.get('X-Requested-With') != 'fetch':
                return error_response('Missing X-Requested-With header.', 400, 'bad_request')
            if request.content_length and not request.is_json:
                return error_response('Send the request body as JSON.', 415, 'unsupported_media_type')
        return None

    from . import account, admin, auth, cart, catalog, delivery, enquiries, orders, payments
    app.register_blueprint(account.bp)
    app.register_blueprint(admin.bp)
    app.register_blueprint(auth.bp)
    app.register_blueprint(catalog.bp)
    app.register_blueprint(cart.bp)
    app.register_blueprint(delivery.bp)
    app.register_blueprint(enquiries.bp)
    app.register_blueprint(orders.bp)
    app.register_blueprint(payments.bp)

    @app.get('/api/health')
    def health():
        return jsonify({'status': 'ok'})

    return app
