"""
Unsubscribe links for list emails (the checklist and newsletters).

Each address gets a link carrying a hash of the address (u) and a signature (t) made
with UNSUBSCRIBE_SECRET, so a link can't be made up to unsubscribe someone else, and
the address itself never appears in a URL. Unsubscribed addresses are kept in
Firestore (collection `unsubscribed`) by hash only.
"""
import hashlib
import hmac
import time
from urllib.parse import urlencode

from flask import current_app

from app.utils import firestore

COLLECTION = "unsubscribed"


class NotConfigured(Exception):
    pass


def address_hash(address):
    return hashlib.sha256(address.strip().lower().encode()).hexdigest()


def _secret():
    secret = current_app.config.get("UNSUBSCRIBE_SECRET")
    if not secret:
        raise NotConfigured("UNSUBSCRIBE_SECRET is not set")
    return secret.encode()


def sign(u):
    return hmac.new(_secret(), u.encode(), hashlib.sha256).hexdigest()[:32]


def valid(u, t):
    if not (isinstance(u, str) and isinstance(t, str) and len(u) == 64 and len(t) == 32):
        return False
    return hmac.compare_digest(sign(u), t)


def _params(address):
    u = address_hash(address)
    return urlencode({"u": u, "t": sign(u)})


def page_link(address):
    """The website page with an Unsubscribe button, for the email's footer."""
    return f"{current_app.config['SITE_URL'].rstrip('/')}/unsubscribe?{_params(address)}"


def headers(address):
    """
    List-Unsubscribe headers, which give Gmail and Apple Mail their own Unsubscribe button.
    The mail app POSTs to the API itself (RFC 8058 one-click), no page involved.
    """
    api = current_app.config["API_URL"].rstrip("/")
    return {
        "List-Unsubscribe": f"<{api}/signup/unsubscribe?{_params(address)}>",
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    }


def footer(address):
    """Text for the bottom of every list email: why they got it, how to stop, our address."""
    mailing_address = current_app.config.get("MAILING_ADDRESS", "")
    lines = [
        "—",
        "You're getting this because you signed up at vitaprep.org.",
        f"Unsubscribe: {page_link(address)}",
    ]
    if mailing_address:
        lines.append(f"Vita Prep, {mailing_address}")
    return "\n".join(lines)


def unsubscribe(u):
    firestore.create(COLLECTION, u, {"at": int(time.time())})


def is_unsubscribed(address):
    return firestore.get(COLLECTION, address_hash(address)) is not None
