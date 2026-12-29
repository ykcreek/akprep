"""
Unsubscribe links for list emails (the checklist and newsletters).

Each address gets a short code: 16 characters naming the address (a hash of it, so the
address itself never appears in a link) and 12 characters of signature made with
UNSUBSCRIBE_SECRET, so nobody can make up a code to unsubscribe someone else.
    https://vitaprep.org/unsubscribe/<28-character code>
Unsubscribed addresses are kept in Firestore (collection `unsubscribed`) by that hash only.
"""
import base64
import hashlib
import hmac
import html
import time

from flask import current_app

from app.utils import firestore

COLLECTION = "unsubscribed"
ID_LENGTH, SIG_LENGTH = 16, 12


class NotConfigured(Exception):
    pass


def _b64(data):
    return base64.urlsafe_b64encode(data).decode().rstrip("=")


def address_hash(address):
    """Full hash of an address, for records that aren't put in links."""
    return hashlib.sha256(address.strip().lower().encode()).hexdigest()


def address_id(address):
    """Short hash of an address (96 bits), used in links and as the unsubscribe record's id."""
    return _b64(hashlib.sha256(address.strip().lower().encode()).digest()[:12])


def _secret():
    secret = current_app.config.get("UNSUBSCRIBE_SECRET")
    if not secret:
        raise NotConfigured("UNSUBSCRIBE_SECRET is not set")
    return secret.encode()


def _sign(id_):
    return _b64(hmac.new(_secret(), id_.encode(), hashlib.sha256).digest()[:9])


def code(address):
    id_ = address_id(address)
    return id_ + _sign(id_)


def read_code(value):
    """The address id inside a valid code, or None if the code is malformed or forged."""
    if not isinstance(value, str) or len(value) != ID_LENGTH + SIG_LENGTH:
        return None
    id_, sig = value[:ID_LENGTH], value[ID_LENGTH:]
    return id_ if hmac.compare_digest(_sign(id_), sig) else None


def page_link(address):
    """The website page with an Unsubscribe button, for the email's footer."""
    return f"{current_app.config['SITE_URL'].rstrip('/')}/unsubscribe/{code(address)}"


def headers(address):
    """
    List-Unsubscribe headers, which give Gmail and Apple Mail their own Unsubscribe button.
    The mail app POSTs to the API itself (RFC 8058 one-click), no page involved.
    """
    api = current_app.config["API_URL"].rstrip("/")
    return {
        "List-Unsubscribe": f"<{api}/signup/unsubscribe?k={code(address)}>",
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    }


def footer(address):
    """Plain-text footer for every list email: why they got it, how to stop, our address."""
    mailing_address = current_app.config.get("MAILING_ADDRESS", "")
    lines = [
        "—",
        "You're getting this because you signed up at vitaprep.org.",
        f"Unsubscribe: {page_link(address)}",
    ]
    if mailing_address:
        lines.append(f"Vita Prep, {mailing_address}")
    return "\n".join(lines)


def footer_html(address):
    """The same footer for the HTML version, where the link is just the word Unsubscribe."""
    mailing_address = current_app.config.get("MAILING_ADDRESS", "")
    parts = [
        "You're getting this because you signed up at vitaprep.org.",
        f'<a href="{html.escape(page_link(address))}" style="color:#6e6e73">Unsubscribe</a>',
    ]
    if mailing_address:
        parts.append(f"Vita Prep, {html.escape(mailing_address)}")
    return (
        "<p style=\"margin:0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;"
        'font-size:12px;line-height:1.5;color:#6e6e73">' + "<br>".join(parts) + "</p>"
    )


def unsubscribe(id_):
    firestore.create(COLLECTION, id_, {"at": int(time.time())})


def is_unsubscribed(address):
    return firestore.get(COLLECTION, address_id(address)) is not None
