"""
Admin sign-in: Google accounts on an allowlist.

1. The admin portal signs in with Google ("Sign in with Google") and sends us the ID token
   Google gave it. We check that token's signature, that it was issued for our own Google
   client (GOOGLE_CLIENT_ID), that the email is verified, and that the email is in ADMIN_EMAILS.
2. We then hand back our own admin pass: the email and an expiry, signed with
   ADMIN_SESSION_SECRET. The portal sends it as "Authorization: Bearer <pass>".
3. @require_admin checks the pass on every admin request, and checks the email is still on
   the allowlist, so removing someone from ADMIN_EMAILS locks them out at once.

There are no passwords: the admins' own Google sign-in (and its 2-step verification) guards it.
"""
import base64
import hashlib
import hmac
import json
import logging
import time
from functools import wraps

from flask import current_app, g, jsonify, request

log = logging.getLogger(__name__)

# How long an admin pass lasts
SESSION_SECONDS = 8 * 60 * 60


class NotConfigured(Exception):
    pass


class NotAllowed(Exception):
    """A valid Google sign-in, but not one of our admins (or not a verified address)."""


def allowed_emails():
    raw = current_app.config.get("ADMIN_EMAILS", "")
    return {e.strip().lower() for e in raw.split(",") if e.strip()}


def _secret():
    secret = current_app.config.get("ADMIN_SESSION_SECRET", "")
    if len(secret) < 32:
        raise NotConfigured("ADMIN_SESSION_SECRET is not set (32+ characters)")
    return secret.encode()


def _b64(data):
    return base64.urlsafe_b64encode(data).decode().rstrip("=")


def _unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))


def _verify_google(credential):
    """Google's checks on its ID token (signature, issuer, expiry, audience). Returns its claims."""
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    return id_token.verify_oauth2_token(credential, google_requests.Request(), current_app.config["GOOGLE_CLIENT_ID"])


def email_from_google(credential, verify=None):
    """The admin's email from a Google ID token. Raises ValueError if the token is bad, NotAllowed if not an admin."""
    if not current_app.config.get("GOOGLE_CLIENT_ID"):
        raise NotConfigured("GOOGLE_CLIENT_ID is not set")
    claims = (verify or _verify_google)(credential)
    email = str(claims.get("email", "")).strip().lower()
    if not email or claims.get("email_verified") is not True:
        raise NotAllowed("Google did not confirm this email address")
    if email not in allowed_emails():
        raise NotAllowed(email)
    return email


def issue(email, now=None):
    """A signed admin pass for this email: (pass, expiry as a unix time)."""
    expires = int(now if now is not None else time.time()) + SESSION_SECONDS
    body = _b64(json.dumps({"e": email, "x": expires}, separators=(",", ":")).encode())
    signature = _b64(hmac.new(_secret(), body.encode(), hashlib.sha256).digest())
    return f"{body}.{signature}", expires


def read(token, now=None):
    """The email in a valid, unexpired pass whose email is still an admin; otherwise None."""
    if not isinstance(token, str) or token.count(".") != 1 or len(token) > 1000:
        return None
    body, signature = token.split(".")
    expected = _b64(hmac.new(_secret(), body.encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(signature, expected):
        return None
    try:
        claims = json.loads(_unb64(body))
        email, expires = str(claims["e"]), int(claims["x"])
    except (ValueError, KeyError, TypeError):
        return None
    if expires < (now if now is not None else time.time()):
        return None
    return email if email in allowed_emails() else None


def require_admin(view):
    """Only signed-in admins reach the route; their email is g.admin_email."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        token = header[7:] if header.startswith("Bearer ") else ""
        try:
            email = read(token)
        except NotConfigured:
            log.error("Admin: ADMIN_SESSION_SECRET is not set")
            return jsonify({"error": "The admin portal isn't set up yet."}), 503
        if not email:
            return jsonify({"error": "Please sign in again."}), 401
        g.admin_email = email
        return view(*args, **kwargs)

    return wrapper
