"""
POST /essay-review/submit: a paid Essay Review's draft.

The buyer reaches the form through a link carrying their Stripe checkout id (from the
redirect after paying, or the purchase email). Before accepting anything, the server
asks Stripe whether that checkout was paid and included an Essay Review. Each review
bought allows one essay: a Firestore record per used slot stops the same purchase
being used again.

The founders get the essay by email (draft attached); the student gets a confirmation.
"""
import logging
import re
import time
from datetime import date

import stripe
from flask import Blueprint, current_app, jsonify, request

from app.utils import firestore
from app.utils.email_utils import send_essay_received, send_essay_to_founders
from app.utils.origins import reject_other_sites
from app.utils.rate_limit import RateLimit, client_ip
from app.utils.stripe_products import checkout as get_checkout, contents

log = logging.getLogger(__name__)

essay_review = Blueprint("essay-review", __name__, url_prefix="/essay-review")
essay_review.before_request(reject_other_sites)

CHECKOUT_ID = re.compile(r"^cs_(test|live)_[A-Za-z0-9]{10,200}$")
EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
TEXT_LIMITS = {"school": 200, "prompt": 3_000, "essay": 25_000}
MESSAGES = {
    "school": "Enter the school this essay is for.",
    "prompt": "Paste the prompt you are answering.",
    "deadline": "Enter the application deadline.",
    "essay": "Paste your draft.",
    "email": "Enter a valid email address, like name@example.com.",
}
PAID = {"paid", "no_payment_required"}
COLLECTION = "essay_reviews"
MAX_BODY_BYTES = 128_000
# 5 submissions per IP per 10 minutes
limiter = RateLimit(limit=5, window_seconds=600)


def validate(data):
    clean, errors = {}, {}
    for key in ("school", "prompt", "essay", "email", "deadline", "checkoutId"):
        value = data.get(key, "")
        clean[key] = value.strip() if isinstance(value, str) else ""

    for key, limit in TEXT_LIMITS.items():
        if not clean[key]:
            errors[key] = MESSAGES[key]
        elif len(clean[key]) > limit:
            errors[key] = f"Please keep this under {limit:,} characters."
    if len(clean["email"]) > 254 or not EMAIL.match(clean["email"]):
        errors["email"] = MESSAGES["email"]
    try:
        date.fromisoformat(clean["deadline"])
        if len(clean["deadline"]) != 10:
            raise ValueError
    except ValueError:
        errors["deadline"] = MESSAGES["deadline"]
    return clean, errors


@essay_review.route("/submit", methods=["POST"])
def submit():
    if request.content_length and request.content_length > MAX_BODY_BYTES:
        return jsonify({"error": "That submission is too large."}), 413
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid submission."}), 400
    if not limiter.allow(client_ip()):
        return jsonify({"error": "Too many submissions. Please wait a few minutes and try again."}), 429

    clean, errors = validate(data)
    if not CHECKOUT_ID.match(clean["checkoutId"]):
        return jsonify({"error": "This link is missing your purchase details. Use the link from your purchase email."}), 403
    if errors:
        return jsonify({"error": "Some answers need fixing.", "errors": errors}), 400
    if not current_app.config.get("STRIPE_SECRET_KEY"):
        log.error("Essay review: STRIPE_SECRET_KEY is not set")
        return jsonify({"error": "Essay reviews aren't available right now."}), 503

    checkout_id = clean["checkoutId"]
    try:
        checkout = get_checkout(checkout_id)
        paid = checkout.get("status") == "complete" and checkout.get("payment_status") in PAID
        allowed = contents(checkout_id).essay_reviews if paid else 0
    except stripe.InvalidRequestError:
        allowed, checkout = 0, None  # no such checkout
    except Exception:
        log.exception("Essay review: checking %s with Stripe failed", checkout_id)
        return jsonify({"error": "We couldn't check your purchase. Please try again."}), 502

    if not allowed:
        return jsonify({"error": "We couldn't find an Essay Review purchase for this link."}), 403

    # Take the first unused slot. Creating a document is all-or-nothing, so two
    # submissions can't take the same slot.
    slot = None
    try:
        for n in range(1, allowed + 1):
            if firestore.create(COLLECTION, f"{checkout_id}-{n}", {"submittedAt": int(time.time())}):
                slot = f"{checkout_id}-{n}"
                break
    except Exception:
        log.exception("Essay review: recording %s failed", checkout_id)
        return jsonify({"error": "Something went wrong. Please try again."}), 502
    if slot is None:
        return jsonify({"error": "This purchase has already been used to send an essay. Email us if you need to change it."}), 409

    buyer = ((checkout.get("customer_details") or {}).get("email")) if checkout else None
    try:
        send_essay_to_founders(clean, buyer)
    except Exception:
        log.exception("Essay review: emailing the founders about %s failed", checkout_id)
        try:
            firestore.delete(COLLECTION, slot)
        except Exception:
            log.exception("Essay review: could not free %s", slot)
        return jsonify({"error": "We couldn't send your essay. Please try again."}), 502

    try:
        send_essay_received(clean["email"], clean["school"], clean["deadline"])
    except Exception:
        log.exception("Essay review: the confirmation email for %s failed", checkout_id)
    return jsonify({"success": True}), 200

