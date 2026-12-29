"""
POST /signup/email: the website's email signups.

- list "checklist": the free checklist. The address is added to the email list and
  emailed the checklist PDF (CHECKLIST_PDF in the PDF bucket).
- list "<product id>": the waitlist for a product that isn't on sale yet.

Each new (address, list) pair becomes a row in the "Email list" tab of the Google Sheet,
which is where the founders see the list. Firestore keeps only a hash of the address,
to spot repeats: someone typing a stranger's address over and over gets that stranger
at most one checklist email a day.

The reply is the same whether or not the address was already on the list, so the form
can't be used to find out who has signed up.
"""
import hashlib
import logging
import os
import re
import time
from datetime import datetime, timezone

from flask import Blueprint, current_app, jsonify, request

from app.utils import firestore, sheets, storage, unsubscribe
from app.utils.email_utils import send_checklist_email
from app.utils.origins import reject_other_sites
from app.utils.rate_limit import RateLimit, client_ip

log = logging.getLogger(__name__)

signup = Blueprint("signup", __name__, url_prefix="/signup")
signup.before_request(reject_other_sites)

EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
LISTS = {"checklist", "teardown", "playbook", "essay-review"}
SOURCES = {"hero", "router", "post-purchase", "product"}
HEADER = ["Signed up (UTC)", "Email", "List", "Source"]
COLLECTION = "signups"
MAX_BODY_BYTES = 4_000
RESEND_AFTER_SECONDS = 24 * 60 * 60
MAX_CHECKLIST_BYTES = 10_000_000
# 5 signups per IP per 10 minutes
limiter = RateLimit(limit=5, window_seconds=600)
# Unsubscribing is harmless, so a looser limit
unsubscribe_limiter = RateLimit(limit=30, window_seconds=600)


def _key(address, list_name):
    """Firestore id for an address on a list: a hash, so the address itself isn't stored there."""
    return hashlib.sha256(f"{list_name}|{address.lower()}".encode()).hexdigest()


@signup.route("/email", methods=["POST"])
def join():
    if request.content_length and request.content_length > MAX_BODY_BYTES:
        return jsonify({"error": "Too large."}), 413
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request."}), 400

    list_name = data.get("list")
    emailed = list_name == "checklist" and bool(current_app.config.get("CHECKLIST_PDF"))

    # Honeypot: people never see this field, bots fill it in. Pretend it worked.
    if data.get("website"):
        log.info("Signup: dropped a request that filled the honeypot")
        return jsonify({"success": True, "emailed": emailed}), 200

    if not limiter.allow(client_ip()):
        return jsonify({"error": "Too many tries. Please wait a few minutes and try again."}), 429

    address = data.get("email")
    address = address.strip() if isinstance(address, str) else ""
    if len(address) > 254 or not EMAIL.match(address):
        return jsonify({"error": "Enter a valid email address, like name@example.com.", "field": "email"}), 400
    source = data.get("source")
    if list_name not in LISTS or source not in SOURCES:
        return jsonify({"error": "Invalid request."}), 400

    config = current_app.config
    sheet_id = config.get("SIGNUP_SHEET_ID") or config.get("INTAKE_SHEET_ID")
    if not sheet_id:
        log.error("Signup: no sheet is set (SIGNUP_SHEET_ID or INTAKE_SHEET_ID)")
        return jsonify({"error": "Signups aren't available right now."}), 503

    key = _key(address, list_name)
    now = int(time.time())
    try:
        record = firestore.get(COLLECTION, key)
        if record is None and firestore.create(COLLECTION, key, {"list": list_name, "createdAt": now, "lastSentAt": 0}):
            record = {"lastSentAt": 0}
            try:
                stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
                sheets.append_row(sheet_id, HEADER, [stamp, address, list_name, source], tab=config["SIGNUP_SHEET_TAB"])
            except Exception:
                # Without the sheet row the address would be lost, so undo and let them retry
                firestore.delete(COLLECTION, key)
                raise
        elif record is None:
            record = firestore.get(COLLECTION, key) or {"lastSentAt": now}  # created by a request a moment ago
    except Exception:
        log.exception("Signup: saving a signup failed")
        return jsonify({"error": "We couldn't sign you up. Please try again."}), 502

    if emailed and now - record.get("lastSentAt", 0) >= RESEND_AFTER_SECONDS:
        try:
            name = config["CHECKLIST_PDF"]
            data = storage.download(config["PDF_BUCKET"], name, MAX_CHECKLIST_BYTES)
            try:
                footer, headers = unsubscribe.footer(address), unsubscribe.headers(address)
            except unsubscribe.NotConfigured:
                footer, headers = "", {}
            footer_html = unsubscribe.footer_html(address) if footer else ""
            send_checklist_email(address, os.path.basename(name), data, footer, headers, footer_html)
            firestore.update(COLLECTION, key, {"lastSentAt": now})
        except Exception:
            log.exception("Signup: sending the checklist failed")
            return jsonify({"error": "You're signed up, but we couldn't send the checklist. Please try again."}), 502

    return jsonify({"success": True, "emailed": emailed}), 200


@signup.route("/unsubscribe", methods=["POST"])
def leave():
    """
    Unsubscribe from list emails. Called by the website's /unsubscribe page (JSON), and
    by mail apps' own Unsubscribe button (RFC 8058 one-click: the code in the URL as ?k=).
    """
    if request.content_length and request.content_length > MAX_BODY_BYTES:
        return jsonify({"error": "Too large."}), 413
    if not unsubscribe_limiter.allow(client_ip()):
        return jsonify({"error": "Too many tries. Please wait a few minutes and try again."}), 429

    data = request.get_json(silent=True) if request.is_json else None
    data = data if isinstance(data, dict) else {}
    try:
        address_id = unsubscribe.read_code(data.get("k") or request.args.get("k"))
        if not address_id:
            return jsonify({"error": "This unsubscribe link isn't valid. Reply to any of our emails and we'll remove you."}), 400
        unsubscribe.unsubscribe(address_id)
    except unsubscribe.NotConfigured:
        log.error("Unsubscribe: UNSUBSCRIBE_SECRET is not set")
        return jsonify({"error": "Unsubscribing isn't available right now. Reply to any of our emails and we'll remove you."}), 503
    except Exception:
        log.exception("Unsubscribe: recording failed")
        return jsonify({"error": "Something went wrong. Please try again."}), 502
    return jsonify({"success": True}), 200
