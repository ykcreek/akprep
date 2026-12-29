"""
Only lets Stripe call a route.

Stripe signs every webhook with the endpoint's signing secret (STRIPE_WEBHOOK_SECRET,
"whsec_..."). A request without a valid, recent signature never reaches the route, so
nobody can fake a "payment succeeded" message.
"""
import logging
from functools import wraps

import stripe
from flask import current_app, g, jsonify, request

log = logging.getLogger(__name__)

# Stripe events are a few KB; refuse anything far bigger before reading it
MAX_EVENT_BYTES = 256_000
# How old a signed request may be, in seconds. Stops a captured request being replayed later.
TOLERANCE_SECONDS = 300


def require_stripe_signature(view):
    """Verify the Stripe-Signature header, then pass the event to the route as g.stripe_event."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        secret = current_app.config.get("STRIPE_WEBHOOK_SECRET")
        if not secret:
            log.error("Stripe webhook called, but STRIPE_WEBHOOK_SECRET is not set")
            return jsonify({"error": "Not available."}), 503

        length = request.content_length
        if length is None:
            return jsonify({"error": "Missing length."}), 411
        if length > MAX_EVENT_BYTES:
            return jsonify({"error": "Too large."}), 413

        # The signature covers the exact bytes Stripe sent, so check the raw body, not parsed JSON
        payload = request.get_data()
        signature = request.headers.get("Stripe-Signature", "")
        try:
            event = stripe.Webhook.construct_event(payload, signature, secret, tolerance=TOLERANCE_SECONDS)
        except (ValueError, stripe.SignatureVerificationError):
            log.warning("Stripe webhook: rejected a request with a missing or invalid signature")
            return jsonify({"error": "Invalid signature."}), 400

        g.stripe_event = event
        return view(*args, **kwargs)

    return wrapper
