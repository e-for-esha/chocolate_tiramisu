from flask import jsonify
from werkzeug.exceptions import HTTPException


class ApiError(Exception):
    """An error returned to the storefront as {"error": {code, message, fields}}."""

    def __init__(self, message, status=400, code='bad_request', fields=None):
        super().__init__(message)
        self.message = message
        self.status = status
        self.code = code
        self.fields = fields or {}


def error_response(message, status, code, fields=None):
    return jsonify({'error': {'code': code, 'message': message, 'fields': fields or {}}}), status


def init_app(app):
    @app.errorhandler(ApiError)
    def handle_api_error(err):
        return error_response(err.message, err.status, err.code, err.fields)

    @app.errorhandler(HTTPException)
    def handle_http_error(err):
        return error_response(err.description, err.code, err.name.lower().replace(' ', '_'))
