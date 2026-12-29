"""
POST /stripe/webhook: emails buyers what they paid for: PDFs as attachments, and for an
Essay Review, the link to send us their essay.

Stripe calls this when a checkout finishes (including Payment Link checkouts). The
browser's success page is never trusted for this: anyone can open it without paying.

Any reply other than 2xx makes Stripe try again, with growing gaps, for up to 3 days,
so on a temporary failure we answer 500 and let it retry. Each attempt shows in the
Stripe dashboard (Developers → Webhooks), where an event can also be resent by hand.
"""
import logging
import os

from flask import Blueprint, current_app, g, jsonify

from app.utils import deliveries, storage
from app.utils.email_utils import send_purchase_email
from app.utils.stripe_auth import require_stripe_signature
from app.utils.stripe_products import BadPdfName, contents

log = logging.getLogger(__name__)

stripe_webhook = Blueprint("stripe-webhook", __name__, url_prefix="/stripe")

# Card payments finish with "completed". Slower methods (bank debits) finish later with
# "async_payment_succeeded"; their "completed" event arrives first with payment still pending.
DELIVER_ON = {"checkout.session.completed", "checkout.session.async_payment_succeeded"}
PAID = {"paid", "no_payment_required"}
# Gmail refuses emails over 25 MB, and attachments grow by a third when encoded
MAX_ATTACHMENT_BYTES = 15_000_000


def _ok(note):
    return jsonify({"received": True, "note": note}), 200


@stripe_webhook.route("/webhook", methods=["POST"])
@require_stripe_signature
def receive():
    event = g.stripe_event
    if event["type"] not in DELIVER_ON:
        return _ok("ignored")

    checkout = event["data"]["object"]
    if checkout.get("mode") != "payment" or checkout.get("payment_status") not in PAID:
        return _ok("not paid yet")

    return _deliver(checkout)


def essay_intake_url(checkout_id):
    """The page where an Essay Review buyer sends their draft. The checkout id proves they paid."""
    site = current_app.config["SITE_URL"].rstrip("/")
    return f"{site}/essay-review/intake?session_id={checkout_id}"


def _deliver(checkout):
    checkout_id = checkout["id"]
    config = current_app.config
    if not config.get("STRIPE_SECRET_KEY"):
        log.error("Stripe webhook: STRIPE_SECRET_KEY is not set, so %s was not delivered", checkout_id)
        return jsonify({"error": "Not configured."}), 500

    try:
        bought = contents(checkout_id)
    except BadPdfName as e:
        log.error("Stripe webhook: product %s has an invalid pdf name in its metadata", e)
        return jsonify({"error": "Product misconfigured."}), 500
    except Exception:
        log.exception("Stripe webhook: could not read the items of %s", checkout_id)
        return jsonify({"error": "Try again."}), 500

    if bought.empty:
        return _ok("nothing to deliver")
    if bought.pdfs and not config.get("PDF_BUCKET"):
        log.error("Stripe webhook: PDF_BUCKET is not set, so %s was not delivered", checkout_id)
        return jsonify({"error": "Not configured."}), 500

    email = (checkout.get("customer_details") or {}).get("email")
    if not email:
        log.error("Stripe webhook: %s has no buyer email, so its purchase was not sent", checkout_id)
        return _ok("no email")

    try:
        if not deliveries.claim(checkout_id):
            return _ok("already delivered")
    except deliveries.InProgress:
        return jsonify({"error": "Already being delivered."}), 409
    except Exception:
        log.exception("Stripe webhook: could not record %s", checkout_id)
        return jsonify({"error": "Try again."}), 500

    try:
        files, total = [], 0
        for item in bought.pdfs:
            data = storage.download(config["PDF_BUCKET"], item.file, MAX_ATTACHMENT_BYTES - total)
            total += len(data)
            files.append((os.path.basename(item.file), data))
        send_purchase_email(
            email,
            products=[item.product for item in bought.pdfs],
            files=files,
            essay_review=bought.essay_review_name if bought.essay_reviews else None,
            essay_url=essay_intake_url(checkout_id) if bought.essay_reviews else None,
        )
    except Exception:
        # Log which checkout failed, never the buyer's details
        log.exception("Stripe webhook: delivering %s failed; Stripe will retry", checkout_id)
        try:
            deliveries.release(checkout_id)
        except Exception:
            log.exception("Stripe webhook: could not release %s; a retry can take over in 15 minutes", checkout_id)
        return jsonify({"error": "Try again."}), 500

    try:
        deliveries.mark_sent(checkout_id)
    except Exception:
        # The email went out. Say so, or Stripe would retry and send it twice.
        log.exception("Stripe webhook: sent %s but could not record it", checkout_id)
    return _ok("delivered")
