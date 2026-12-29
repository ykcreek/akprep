"""
The admin portal's sign-in and dashboards.

  POST /admin/session    Google ID token in, admin pass out (see app/utils/admin_auth.py)
  GET  /admin/me         who is signed in
  GET  /admin/overview   subscriber counts and the last 30 days of visits
  GET  /admin/analytics  visits by day, source, campaign and landing page (?days=7..90)

Logos and products have their own files (admin_logos.py, admin_products.py).
"""
import logging

from flask import Blueprint, g, jsonify, request

from app.utils import admin_auth, firestore, subscribers, visits
from app.utils.origins import reject_other_sites
from app.utils.rate_limit import RateLimit, client_ip

log = logging.getLogger(__name__)

admin = Blueprint("admin", __name__, url_prefix="/admin")
admin.before_request(reject_other_sites)

# Sign-in attempts per IP per 10 minutes
sign_in_limiter = RateLimit(limit=10, window_seconds=600)


@admin.route("/session", methods=["POST"])
def sign_in():
    if request.content_length and request.content_length > 8_000:
        return jsonify({"error": "Too large."}), 413
    if not sign_in_limiter.allow(client_ip()):
        return jsonify({"error": "Too many tries. Please wait a few minutes."}), 429
    data = request.get_json(silent=True)
    credential = data.get("credential") if isinstance(data, dict) else None
    if not isinstance(credential, str) or not credential:
        return jsonify({"error": "Invalid request."}), 400
    try:
        email = admin_auth.email_from_google(credential)
        token, expires = admin_auth.issue(email)
    except admin_auth.NotConfigured as e:
        log.error("Admin: %s", e)
        return jsonify({"error": "The admin portal isn't set up yet."}), 503
    except admin_auth.NotAllowed as e:
        log.warning("Admin: refused sign-in for %s", e)
        return jsonify({"error": "This Google account doesn't have admin access."}), 403
    except ValueError:
        return jsonify({"error": "Google sign-in failed. Please try again."}), 401
    log.info("Admin: %s signed in", email)
    return jsonify({"token": token, "email": email, "expiresAt": expires}), 200


@admin.route("/me")
@admin_auth.require_admin
def me():
    return jsonify({"email": g.admin_email})


def _visits(days):
    keys = visits.last_days(days)
    return visits.summarize(firestore.get_many(visits.COLLECTION, keys), keys)


@admin.route("/overview")
@admin_auth.require_admin
def overview():
    try:
        subs = subscribers.counts()
    except Exception:
        log.exception("Admin: reading subscriber counts failed")
        subs = None
    try:
        recent = _visits(30)
    except Exception:
        log.exception("Admin: reading visit counts failed")
        recent = None
    return jsonify({"subscribers": subs, "visits": recent})


@admin.route("/analytics")
@admin_auth.require_admin
def analytics():
    try:
        days = min(max(int(request.args.get("days", 30)), 7), 90)
    except ValueError:
        days = 30
    try:
        return jsonify(_visits(days))
    except Exception:
        log.exception("Admin: reading visit counts failed")
        return jsonify({"error": "Couldn't load visits. Please try again."}), 502
