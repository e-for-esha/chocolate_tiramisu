from http import HTTPStatus

from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


class ApiError(Exception):
    """An error returned to the storefront as {"error": {code, message, fields}}."""

    def __init__(self, message, status=400, code='bad_request', fields=None):
        super().__init__(message)
        self.message = message
        self.status = status
        self.code = code
        self.fields = fields or {}


def error_response(message, status, code, fields=None, headers=None):
    return JSONResponse({'error': {'code': code, 'message': message, 'fields': fields or {}}},
                        status_code=status, headers=headers)


def init_app(app):
    @app.exception_handler(ApiError)
    async def handle_api_error(_request, err):
        return error_response(err.message, err.status, err.code, err.fields)

    @app.exception_handler(HTTPException)
    async def handle_http_error(_request, err):
        code = HTTPStatus(err.status_code).phrase.lower().replace(' ', '_')
        return error_response(err.detail, err.status_code, code, headers=err.headers)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_request, _err):
        return error_response('The request is malformed.', 422, 'validation_failed')

    @app.exception_handler(Exception)
    async def handle_unexpected_error(_request, _err):
        return error_response('The server hit an unexpected error.', 500, 'internal_server_error')
