"""
Which websites may call the browser-facing routes (the interest form).

Browsers send an Origin header saying which site a request comes from. CORS stops
other sites' pages from reading our replies, and reject_other_sites() refuses their
requests outright. Requests with no Origin (curl, scripts) can't be stopped this way;
the rate limit and validation handle those. The Stripe webhook doesn't use this:
Stripe calls it server to server, and its signature is the check there.
"""
import os

from flask import current_app, jsonify, request

DEFAULT_ORIGINS = "https://vitaprep.org,https://vitaprep-staging.web.app"


def allowed_origins():
    """From ALLOWED_ORIGINS (comma-separated, exact matches like https://vitaprep.org)."""
    raw = os.getenv("ALLOWED_ORIGINS", DEFAULT_ORIGINS)
    return [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]


def reject_other_sites():
    """Use as a before_request hook: 403 for a browser request from a site not on the list."""
    origin = request.headers.get("Origin")
    if origin and origin not in current_app.config.get("ALLOWED_ORIGINS", []):
        return jsonify({"error": "Not allowed from this site."}), 403
    return None
