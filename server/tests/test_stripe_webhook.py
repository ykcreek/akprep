"""
Tests for POST /stripe/webhook (buyers get their PDFs by email).
Stripe, Cloud Storage and Firestore are replaced by fakes; the signature check is real.
"""
import hashlib
import hmac
import json
import time
from types import SimpleNamespace

import pytest
from flask import Flask

from app.config import mail
from app.routes import stripe_webhook as route
from app.utils import deliveries
from app.utils.stripe_products import BadPdfName, Contents, PdfItem, contents

SECRET = "whsec_test_secret"
PDF = b"%PDF-1.7 essay"


def sign(payload, secret=SECRET, at=None):
    at = int(at if at is not None else time.time())
    digest = hmac.new(secret.encode(), f"{at}.{payload}".encode(), hashlib.sha256).hexdigest()
    return f"t={at},v1={digest}"


def event(kind="checkout.session.completed", status="paid", checkout_id="cs_test_1", email="buyer@example.com"):
    return {
        "id": "evt_1",
        "object": "event",
        "type": kind,
        "data": {
            "object": {
                "id": checkout_id,
                "object": "checkout.session",
                "mode": "payment",
                "payment_status": status,
                "customer_details": {"email": email},
            }
        },
    }


class FakeDeliveries:
    """Stands in for the Firestore records."""

    def __init__(self):
        self.status = {}
        self.in_progress = set()

    def claim(self, checkout_id):
        if checkout_id in self.in_progress:
            raise deliveries.InProgress(checkout_id)
        if self.status.get(checkout_id) == "sent":
            return False
        self.status[checkout_id] = "sending"
        return True

    def mark_sent(self, checkout_id):
        self.status[checkout_id] = "sent"

    def release(self, checkout_id):
        self.status.pop(checkout_id, None)


@pytest.fixture
def setup(monkeypatch):
    app = Flask(__name__)
    app.config.update(
        TESTING=True,
        MAIL_USERNAME="inbox@example.com",
        MAIL_DEFAULT_SENDER="inbox@example.com",
        STRIPE_SECRET_KEY="rk_test_x",
        STRIPE_WEBHOOK_SECRET=SECRET,
        PDF_BUCKET="vitaprep-pdfs",
        SITE_URL="https://vitaprep.org",
    )
    mail.init_app(app)
    app.register_blueprint(route.stripe_webhook)

    state = SimpleNamespace(
        bought=Contents(pdfs=[PdfItem(product="Why NYU Essay", file="essays/why-nyu.pdf")]),
        files={"essays/why-nyu.pdf": PDF},
        downloads=[],
        store=FakeDeliveries(),
    )

    def fake_download(bucket, name, max_bytes):
        state.downloads.append((bucket, name))
        data = state.files[name]  # KeyError stands in for a missing file
        if len(data) > max_bytes:
            raise route.storage.FileTooLarge(name)
        return data

    monkeypatch.setattr(route, "contents", lambda checkout_id: state.bought)
    monkeypatch.setattr(route.storage, "download", fake_download)
    for name in ("claim", "mark_sent", "release"):
        monkeypatch.setattr(route.deliveries, name, getattr(state.store, name))

    state.client = app.test_client()
    return state


def post(client, body, signature=None):
    payload = json.dumps(body)
    headers = {"Content-Type": "application/json"}
    if signature is not False:
        headers["Stripe-Signature"] = signature or sign(payload)
    with mail.record_messages() as outbox:
        res = client.post("/stripe/webhook", data=payload, headers=headers)
    return res, outbox


# --- Only Stripe gets in ------------------------------------------------------------


def test_missing_signature_is_rejected(setup):
    res, outbox = post(setup.client, event(), signature=False)
    assert res.status_code == 400 and outbox == []


def test_signature_from_another_secret_is_rejected(setup):
    payload = json.dumps(event())
    res, outbox = post(setup.client, event(), signature=sign(payload, secret="whsec_attacker"))
    assert res.status_code == 400 and outbox == []


def test_tampered_body_is_rejected(setup):
    signed_for = json.dumps(event(email="buyer@example.com"))
    res, outbox = post(setup.client, event(email="attacker@example.com"), signature=sign(signed_for))
    assert res.status_code == 400 and outbox == []


def test_old_signed_request_cannot_be_replayed(setup):
    payload = json.dumps(event())
    res, outbox = post(setup.client, event(), signature=sign(payload, at=time.time() - 3600))
    assert res.status_code == 400 and outbox == []


def test_without_a_webhook_secret_nothing_is_accepted(setup):
    setup.client.application.config["STRIPE_WEBHOOK_SECRET"] = ""
    res, outbox = post(setup.client, event())
    assert res.status_code == 503 and outbox == []


def test_oversized_request_is_refused(setup):
    body = event()
    body["padding"] = "x" * 300_000
    res, outbox = post(setup.client, body)
    assert res.status_code == 413 and outbox == []


def test_get_is_not_allowed(setup):
    assert setup.client.get("/stripe/webhook").status_code == 405


# --- Delivering the PDF -------------------------------------------------------------


def test_paid_checkout_emails_the_pdf_to_the_buyer(setup):
    res, outbox = post(setup.client, event())
    assert res.status_code == 200 and res.get_json()["note"] == "delivered"
    assert setup.downloads == [("vitaprep-pdfs", "essays/why-nyu.pdf")]
    assert len(outbox) == 1
    msg = outbox[0]
    assert msg.recipients == ["buyer@example.com"]
    assert msg.subject == "Your Vita Prep order"
    assert "The Vita Prep Team" in msg.body and "The Vita Prep Team" in msg.html
    assert "Why NYU Essay" in msg.body
    attachment = msg.attachments[0]
    assert (attachment.filename, attachment.content_type, attachment.data) == ("why-nyu.pdf", "application/pdf", PDF)
    assert setup.store.status["cs_test_1"] == "sent"


def test_repeated_event_sends_only_once(setup):
    post(setup.client, event())
    res, outbox = post(setup.client, event())
    assert res.status_code == 200 and res.get_json()["note"] == "already delivered"
    assert outbox == []


def test_slow_payment_waits_for_the_success_event(setup):
    res, outbox = post(setup.client, event(status="unpaid"))
    assert res.status_code == 200 and outbox == []
    res, outbox = post(setup.client, event(kind="checkout.session.async_payment_succeeded"))
    assert res.status_code == 200 and len(outbox) == 1


def test_other_events_are_ignored(setup):
    res, outbox = post(setup.client, event(kind="checkout.session.expired"))
    assert res.status_code == 200 and res.get_json()["note"] == "ignored"
    assert outbox == [] and setup.downloads == []


def test_products_without_a_pdf_send_nothing(setup):
    setup.bought = Contents()
    res, outbox = post(setup.client, event())
    assert res.status_code == 200 and res.get_json()["note"] == "nothing to deliver"
    assert outbox == [] and setup.store.status == {}


def test_delivery_already_under_way_asks_stripe_to_retry(setup):
    setup.store.in_progress.add("cs_test_1")
    res, outbox = post(setup.client, event())
    assert res.status_code == 409 and outbox == []


def test_missing_pdf_fails_releases_and_succeeds_on_retry(setup):
    setup.files = {}
    res, outbox = post(setup.client, event())
    assert res.status_code == 500 and outbox == []
    assert "cs_test_1" not in setup.store.status  # released, so the retry can send

    setup.files = {"essays/why-nyu.pdf": PDF}
    res, outbox = post(setup.client, event())
    assert res.status_code == 200 and len(outbox) == 1


def test_email_failure_releases_for_retry(setup, monkeypatch):
    def broken(*args, **kwargs):
        raise OSError("SMTP down")

    monkeypatch.setattr(route, "send_purchase_email", broken)
    res, _ = post(setup.client, event())
    assert res.status_code == 500
    assert "cs_test_1" not in setup.store.status


def test_pdf_too_large_to_email_fails(setup):
    setup.files = {"essays/why-nyu.pdf": b"x" * (route.MAX_ATTACHMENT_BYTES + 1)}
    res, outbox = post(setup.client, event())
    assert res.status_code == 500 and outbox == []


def test_missing_settings_fail_loudly(setup):
    setup.client.application.config["PDF_BUCKET"] = ""
    res, outbox = post(setup.client, event())
    assert res.status_code == 500 and outbox == []


# --- Reading products from Stripe ---------------------------------------------------


def stripe_items(*metadata, quantity=1):
    data = []
    for i, meta in enumerate(metadata):
        product = SimpleNamespace(id=f"prod_{i}", name=f"Product {i}", metadata=meta)
        data.append(SimpleNamespace(price=SimpleNamespace(product=product), quantity=quantity))
    lists = SimpleNamespace(list=lambda checkout_id, params: SimpleNamespace(data=data))
    return SimpleNamespace(checkout=SimpleNamespace(sessions=SimpleNamespace(line_items=lists)))


def test_contents_reads_product_metadata():
    client = stripe_items({"pdf": "a.pdf"}, {}, {"pdf": "folder/b essay.pdf"}, {"pdf": "a.pdf"})
    assert contents("cs_1", client=client).pdfs == [
        PdfItem(product="Product 0", file="a.pdf"),
        PdfItem(product="Product 2", file="folder/b essay.pdf"),
    ]


@pytest.mark.parametrize("name", ["../secret.pdf", "/etc/passwd.pdf", "notes.txt", "a/../../b.pdf", ""])
def test_contents_refuses_unsafe_file_names(name):
    if not name:
        assert contents("cs_1", client=stripe_items({"pdf": name})).empty
        return
    with pytest.raises(BadPdfName):
        contents("cs_1", client=stripe_items({"pdf": name}))


def test_contents_counts_essay_reviews():
    bought = contents("cs_1", client=stripe_items({"service": "essay-review"}, {"pdf": "a.pdf"}, quantity=2))
    assert bought.essay_reviews == 2 and bought.essay_review_name == "Product 0"
    assert [p.file for p in bought.pdfs] == ["a.pdf"]


# --- Essay Review purchases ---------------------------------------------------------


def test_essay_review_purchase_emails_the_intake_link(setup):
    setup.bought = Contents(essay_reviews=1, essay_review_name="Essay Review")
    res, outbox = post(setup.client, event(checkout_id="cs_test_essay123"))
    assert res.status_code == 200 and len(outbox) == 1
    msg = outbox[0]
    link = "https://vitaprep.org/essay-review/intake?session_id=cs_test_essay123"
    assert f"Submit your essay: {link}" in msg.body and f'href="{link}"' in msg.html
    assert "Essay Review" in msg.body and msg.attachments == []
    assert setup.downloads == []


def test_essay_review_needs_no_pdf_bucket(setup):
    setup.client.application.config["PDF_BUCKET"] = ""
    setup.bought = Contents(essay_reviews=1, essay_review_name="Essay Review")
    res, outbox = post(setup.client, event())
    assert res.status_code == 200 and len(outbox) == 1
