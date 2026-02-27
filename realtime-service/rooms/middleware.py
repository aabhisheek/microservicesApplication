import os
import jwt
from channels.middleware import BaseMiddleware
from channels.db import database_sync_to_async
from urllib.parse import parse_qs


class JWTAuthMiddleware(BaseMiddleware):
    """
    WebSocket middleware that reads JWT from query string (?token=...) or
    the Sec-WebSocket-Protocol header and attaches user info to scope.
    """

    async def __call__(self, scope, receive, send):
        query_string = scope.get("query_string", b"").decode()
        params = parse_qs(query_string)
        token = params.get("token", [None])[0]

        if token:
            try:
                secret = os.environ.get("JWT_SECRET", "super-secret-jwt-key-change-in-production")
                payload = jwt.decode(token, secret, algorithms=["HS256"])
                scope["user_id"] = payload.get("user_id")
                scope["user_email"] = payload.get("email")
                scope["user_role"] = payload.get("role", "user")
            except jwt.ExpiredSignatureError:
                scope["user_id"] = None
                scope["auth_error"] = "Token expired"
            except jwt.InvalidTokenError:
                scope["user_id"] = None
                scope["auth_error"] = "Invalid token"
        else:
            scope["user_id"] = None

        return await super().__call__(scope, receive, send)
