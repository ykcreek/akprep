"""
Tests for POST /signup/email and POST /essay-review/submit.
Firestore, Sheets, Cloud Storage and Stripe are fakes; emails are recorded, not sent.
"""
from types import SimpleNamespace

import pytest
import stripe
from flask import Flask

from app.config import mail
from app.routes import essay_review as essay_route
from app.routes import signup as signup_route
from app.utils import unsubscribe
from app.utils.stripe_products import Contents

CHECKLIST = b"%PDF checklist"
CHECKOUT = "cs_test_a1b2c3d4e5f6g7"


class FakeStore:
    def __init__(self):
        self.docs = {}
        self.fail = False

    def _check(self):
        if self.fail:
            raise OSError("Firestore down")

    def create(self, collection, doc_id, fields):
        self._check()
        if (collection, doc_id) in self.docs:
            return False
        self.docs[(collection, doc_id)] = dict(fields)
        return True

    def get(self, collection, doc_id):
        self._check()
        doc = self.docs.get((collection, doc_id))
        return dict(doc) if doc else None

    def update(self, collection, doc_id, fields):
        self._check()
        self.docs[(collection, doc_id)].update(fields)

    def delete(self, collection, doc_id):
        self.docs.pop((collection, doc_id), None)


@pytest.fixture
def env(monkeypatch):
    app = Flask(__name__)
    app.config.update(
        TESTING=True,
        MAIL_USERNAME="inbox@example.com",
        MAIL_DEFAULT_SENDER="inbox@example.com",
        INTAKE_NOTIFY_TO="founder@example.com",
        INTAKE_SHEET_ID="sheet-1",
        SIGNUP_SHEET_ID="",
        SIGNUP_SHEET_TAB="Email list",
        CHECKLIST_PDF="checklist.pdf",
        PDF_BUCKET="vitaprep-pdfs",
        STRIPE_SECRET_KEY="rk_test_x",
        ALLOWED_ORIGINS=["https://vitaprep.org"],
        UNSUBSCRIBE_SECRET="test-secret",
        SITE_URL="https://vitaprep.org",
        API_URL="https://api.example",
        MAILING_ADDRESS="PO Box 1, Newark, NJ 07101",
    )
    mail.init_app(app)
    app.register_blueprint(signup_route.signup)
    app.register_blueprint(essay_route.essay_review)
    signup_route.limiter._hits.clear()
    signup_route.unsubscribe_limiter._hits.clear()
    essay_route.limiter._hits.clear()

    store = FakeStore()
    state = SimpleNamespace(store=store, rows=[], sheet_fails=False, now=1_800_000_000)
    for module in (signup_route, essay_route, unsubscribe):
        for name in ("create", "get", "update", "delete"):
            monkeypatch.setattr(module.firestore, name, getattr(store, name))

    def append_row(sheet_id, header, row, tab=None):
        if state.sheet_fails:
            raise OSError("Sheets down")
        state.rows.append((sheet_id, tab, row))

    monkeypatch.setattr(signup_route.sheets, "append_row", append_row)
    monkeypatch.setattr(signup_route.storage, "download", lambda bucket, name, max_bytes: CHECKLIST)
    monkeypatch.setattr(signup_route.time, "time", lambda: state.now)

    # Stripe: a paid checkout with one Essay Review
    state.checkout = {"id": CHECKOUT, "status": "complete", "payment_status": "paid", "customer_details": {"email": "buyer@example.com"}}
    state.bought = Contents(essay_reviews=1, essay_review_name="Essay Review")

    def get_checkout(checkout_id):
        if checkout_id != CHECKOUT:
            raise stripe.InvalidRequestError("No such checkout.session", "id")
        return state.checkout

    monkeypatch.setattr(essay_route, "get_checkout", get_checkout)
    monkeypatch.setattr(essay_route, "contents", lambda checkout_id: state.bought)

    state.client = app.test_client()
    return state


def join(state, ip="1.1.1.1", origin="https://vitaprep.org", **body):
    payload = {"email": "student@example.com", "list": "checklist", "source": "hero", "website": ""} | body
    headers = {"X-Forwarded-For": ip, "Origin": origin}
    with mail.record_messages() as outbox:
        res = state.client.post("/signup/email", json=payload, headers=headers)
    return res, outbox


# --- Email signup -------------------------------------------------------------------


def test_checklist_signup_saves_the_row_and_emails_the_pdf(env):
    res, outbox = join(env)
    assert res.status_code == 200 and res.get_json() == {"success": True, "emailed": True}
    assert env.rows == [("sheet-1", "Email list", [env.rows[0][2][0], "student@example.com", "checklist", "hero"])]
    assert len(outbox) == 1
    msg = outbox[0]
    assert msg.recipients == ["student@example.com"]
    assert msg.attachments[0].data == CHECKLIST and msg.attachments[0].filename == "checklist.pdf"
    with env.client.application.app_context():
        code = unsubscribe.code("student@example.com")
    assert len(code) == 28 and f"https://vitaprep.org/unsubscribe/{code}" in msg.body and "PO Box 1" in msg.body
    assert f'>Unsubscribe</a>' in msg.html and f"/unsubscribe/{code}" in msg.html
    assert msg.extra_headers["List-Unsubscribe-Post"] == "List-Unsubscribe=One-Click"
    assert msg.extra_headers["List-Unsubscribe"] == f"<https://api.example/signup/unsubscribe?k={code}>"


def test_firestore_never_holds_the_address(env):
    join(env)
    assert all("student@example.com" not in str(key) + str(doc) for key, doc in env.store.docs.items())


def test_same_address_is_not_emailed_twice_in_a_day(env):
    join(env)
    res, outbox = join(env, email="Student@Example.com", ip="2.2.2.2")
    assert res.status_code == 200 and res.get_json() == {"success": True, "emailed": True}  # same reply
    assert outbox == [] and len(env.rows) == 1

    env.now += signup_route.RESEND_AFTER_SECONDS
    res, outbox = join(env, ip="3.3.3.3")
    assert len(outbox) == 1 and len(env.rows) == 1


def test_waitlist_signup_saves_but_sends_nothing(env):
    res, outbox = join(env, list="playbook", source="product")
    assert res.status_code == 200 and res.get_json() == {"success": True, "emailed": False}
    assert outbox == [] and env.rows[0][2][2:] == ["playbook", "product"]


def test_without_a_checklist_file_signups_are_still_saved(env):
    env.client.application.config["CHECKLIST_PDF"] = ""
    res, outbox = join(env)
    assert res.get_json() == {"success": True, "emailed": False}
    assert outbox == [] and len(env.rows) == 1


@pytest.mark.parametrize("body", [{"email": "not-an-email"}, {"email": "a@b.co" + "x" * 260}, {"list": "everything"}, {"source": "elsewhere"}])
def test_bad_signups_are_rejected(env, body):
    res, outbox = join(env, **body)
    assert res.status_code == 400 and outbox == [] and env.rows == []


def test_honeypot_pretends_to_succeed(env):
    res, outbox = join(env, website="spam.example")
    assert res.status_code == 200 and outbox == [] and env.rows == []


def test_other_sites_are_refused(env):
    res, outbox = join(env, origin="https://evil.example")
    assert res.status_code == 403 and outbox == []


def test_signups_are_rate_limited(env):
    for i in range(5):
        assert join(env, email=f"s{i}@example.com")[0].status_code == 200
    res, outbox = join(env, email="s6@example.com")
    assert res.status_code == 429 and outbox == []


def test_sheet_failure_undoes_the_signup_so_a_retry_works(env):
    env.sheet_fails = True
    res, outbox = join(env)
    assert res.status_code == 502 and outbox == [] and env.store.docs == {}
    env.sheet_fails = False
    res, outbox = join(env, ip="9.9.9.9")
    assert res.status_code == 200 and len(outbox) == 1


def test_firestore_failure_is_an_error(env):
    env.store.fail = True
    res, outbox = join(env)
    assert res.status_code == 502 and outbox == [] and env.rows == []


# --- Essay Review -------------------------------------------------------------------

ESSAY = {
    "checkoutId": CHECKOUT,
    "school": "NYU Stern",
    "prompt": "Why are you transferring?",
    "deadline": "2027-03-01",
    "essay": "My draft about wanting to study finance…",
    "email": "student@example.com",
}


def send(state, ip="1.1.1.1", origin="https://vitaprep.org", **body):
    with mail.record_messages() as outbox:
        res = state.client.post("/essay-review/submit", json=ESSAY | body, headers={"X-Forwarded-For": ip, "Origin": origin})
    return res, outbox


def test_paid_essay_goes_to_founders_and_student_gets_confirmation(env):
    res, outbox = send(env)
    assert res.status_code == 200 and res.get_json() == {"success": True}
    founders, student = outbox
    assert founders.recipients == ["founder@example.com"] and founders.reply_to == "student@example.com"
    assert "NYU Stern" in founders.subject and "buyer@example.com" in founders.body
    assert founders.attachments[0].data.decode("utf-8") == ESSAY["essay"]
    assert student.recipients == ["student@example.com"] and "NYU Stern" in student.body


def test_one_essay_per_review_bought(env):
    send(env)
    res, outbox = send(env, ip="2.2.2.2")
    assert res.status_code == 409 and outbox == []


def test_two_reviews_bought_allow_two_essays(env):
    env.bought = Contents(essay_reviews=2)
    assert send(env)[0].status_code == 200
    assert send(env, ip="2.2.2.2")[0].status_code == 200
    assert send(env, ip="3.3.3.3")[0].status_code == 409


@pytest.mark.parametrize("checkout_id", ["", "cs_test_doesnotexist123", "pi_123", "cs_test_../../x"])
def test_unknown_or_malformed_checkouts_are_refused(env, checkout_id):
    res, outbox = send(env, checkoutId=checkout_id)
    assert res.status_code == 403 and outbox == []


def test_unpaid_checkout_is_refused(env):
    env.checkout = env.checkout | {"payment_status": "unpaid"}
    res, outbox = send(env)
    assert res.status_code == 403 and outbox == []


def test_checkout_without_an_essay_review_is_refused(env):
    env.bought = Contents()
    res, outbox = send(env)
    assert res.status_code == 403 and outbox == []


def test_missing_answers_come_back_by_field(env):
    res, outbox = send(env, school="", deadline="next week", essay="")
    assert res.status_code == 400 and outbox == []
    assert set(res.get_json()["errors"]) == {"school", "deadline", "essay"}


def test_overlong_essay_is_rejected(env):
    res, _ = send(env, essay="x" * 25_001)
    assert res.status_code == 400 and "essay" in res.get_json()["errors"]


def test_failed_founder_email_frees_the_slot(env, monkeypatch):
    def broken(*args):
        raise OSError("SMTP down")

    monkeypatch.setattr(essay_route, "send_essay_to_founders", broken)
    res, _ = send(env)
    assert res.status_code == 502 and env.store.docs == {}


def test_essay_from_other_site_is_refused(env):
    res, outbox = send(env, origin="https://evil.example")
    assert res.status_code == 403 and outbox == []


# --- Unsubscribing ------------------------------------------------------------------


def link_code(state, address="student@example.com"):
    with state.client.application.app_context():
        return unsubscribe.code(address)


def test_unsubscribe_from_the_website_page(env):
    k = link_code(env)
    res = env.client.post("/signup/unsubscribe", json={"k": k}, headers={"Origin": "https://vitaprep.org"})
    assert res.status_code == 200
    with env.client.application.app_context():
        assert unsubscribe.is_unsubscribed("Student@Example.com")
        assert not unsubscribe.is_unsubscribed("someone@example.com")


def test_one_click_unsubscribe_from_a_mail_app(env):
    k = link_code(env)
    # Mail apps POST form data to the header's URL, with no Origin
    res = env.client.post(f"/signup/unsubscribe?k={k}", data="List-Unsubscribe=One-Click",
                          content_type="application/x-www-form-urlencoded")
    assert res.status_code == 200
    with env.client.application.app_context():
        assert unsubscribe.is_unsubscribed("student@example.com")


def test_unsubscribing_twice_is_fine(env):
    k = link_code(env)
    for _ in range(2):
        assert env.client.post("/signup/unsubscribe", json={"k": k}).status_code == 200


@pytest.mark.parametrize("change", ["signature", "address", "missing", "short"])
def test_forged_unsubscribe_links_do_nothing(env, change):
    k = link_code(env)
    if change == "signature":
        k = k[:16] + "A" * 12
    elif change == "address":
        k = link_code(env, "victim@example.com")[:16] + k[16:]  # someone else's id with our signature
    elif change == "missing":
        k = None
    else:
        k = k[:20]
    res = env.client.post("/signup/unsubscribe", json={"k": k})
    assert res.status_code == 400 and env.store.docs == {}


def test_unsubscribe_without_a_secret_is_unavailable(env):
    env.client.application.config["UNSUBSCRIBE_SECRET"] = ""
    res = env.client.post("/signup/unsubscribe", json={"k": "a" * 28})
    assert res.status_code == 503


def test_signing_up_again_does_not_undo_an_unsubscribe(env):
    env.client.post("/signup/unsubscribe", json={"k": link_code(env)})
    env.now += signup_route.RESEND_AFTER_SECONDS
    res, outbox = join(env)
    assert res.status_code == 200 and len(outbox) == 1  # they still get the checklist they asked for
    with env.client.application.app_context():
        assert unsubscribe.is_unsubscribed("student@example.com")


def test_checklist_still_sends_without_unsubscribe_secret(env):
    env.client.application.config["UNSUBSCRIBE_SECRET"] = ""
    res, outbox = join(env)
    assert res.status_code == 200 and 'reply with "unsubscribe"' in outbox[0].body
