"""
Tests for the admin portal's routes (sign-in, overview, analytics, logos, products), the public
/site routes, and their helpers. Google, Firestore, Cloud Storage and Stripe are fakes.
"""
import io
import json
from datetime import datetime, timezone
from types import SimpleNamespace

import pytest
import stripe

from app import create_app
from app.routes import admin as admin_route
from app.routes import admin_logos, admin_products, site as site_route
from app.utils import admin_auth, catalog, firestore, subscribers, unsubscribe, visits

SECRET = "s" * 40
# The real counter write, kept before the fixture swaps in the fake
REAL_INCREMENT = firestore.increment
ADMIN = "founder@example.com"
SITE = "https://vitaprep.org"
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 100


class FakeStore:
    """Firestore with the calls the admin routes use."""

    def __init__(self):
        self.docs = {}
        self.increments = []

    def list_all(self, collection):
        return {i: dict(d) for (c, i), d in self.docs.items() if c == collection}

    def list_ids(self, collection):
        return [i for (c, i) in self.docs if c == collection]

    def get(self, collection, doc_id):
        doc = self.docs.get((collection, doc_id))
        return dict(doc) if doc else None

    def create(self, collection, doc_id, fields):
        if (collection, doc_id) in self.docs:
            return False
        self.docs[(collection, doc_id)] = dict(fields)
        return True

    def update(self, collection, doc_id, fields):
        self.docs[(collection, doc_id)].update(fields)

    def delete(self, collection, doc_id):
        self.docs.pop((collection, doc_id), None)

    def get_many(self, collection, ids):
        return {i: self.docs[(collection, i)] for i in ids if (collection, i) in self.docs}

    def increment(self, collection, doc_id, counters):
        self.increments.append((collection, doc_id, counters))


class FakeBucket:
    def __init__(self):
        self.files = {}

    def upload(self, bucket, name, data, content_type, cache_control=None):
        self.files[(bucket, name)] = (data, content_type, cache_control)

    def delete(self, bucket, name):
        self.files.pop((bucket, name), None)


@pytest.fixture
def app(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", SITE)
    application = create_app()
    application.config.update(
        TESTING=True,
        GOOGLE_CLIENT_ID="client-1.apps.googleusercontent.com",
        ADMIN_EMAILS=f" {ADMIN.upper()} , other@example.com",
        ADMIN_SESSION_SECRET=SECRET,
        SITE_ASSETS_BUCKET="vitaprep-site-assets",
        PDF_BUCKET="vitaprep-pdfs",
        STRIPE_SECRET_KEY="rk_test_x",
        INTAKE_SHEET_ID="sheet-1",
    )
    store, bucket = FakeStore(), FakeBucket()
    for name in ("list_all", "list_ids", "get", "create", "update", "delete", "get_many", "increment"):
        monkeypatch.setattr(firestore, name, getattr(store, name))
    monkeypatch.setattr("app.utils.storage.upload", bucket.upload)
    monkeypatch.setattr("app.utils.storage.delete", bucket.delete)
    for limiter in (admin_route.sign_in_limiter, site_route.visit_limiter):
        limiter._hits.clear()
    application.store, application.bucket = store, bucket
    return application


@pytest.fixture
def client(app):
    return app.test_client()


def auth(app, email=ADMIN):
    with app.app_context():
        token, _ = admin_auth.issue(email)
    return {"Authorization": f"Bearer {token}", "Origin": SITE}


# --- Admin passes --------------------------------------------------------------------------


def test_pass_round_trip_expiry_and_tampering(app):
    with app.app_context():
        token, expires = admin_auth.issue(ADMIN, now=1000)
        assert expires == 1000 + admin_auth.SESSION_SECONDS
        assert admin_auth.read(token, now=2000) == ADMIN
        assert admin_auth.read(token, now=expires + 1) is None
        body, sig = token.split(".")
        assert admin_auth.read(f"{body}.{sig[:-2]}AA", now=2000) is None
        forged = admin_auth._b64(json.dumps({"e": "x@evil.com", "x": 9e12}).encode())
        assert admin_auth.read(f"{forged}.{sig}", now=2000) is None
        assert admin_auth.read("nonsense", now=2000) is None


def test_pass_stops_working_when_removed_from_the_allowlist(app):
    with app.app_context():
        token, _ = admin_auth.issue(ADMIN)
        app.config["ADMIN_EMAILS"] = "other@example.com"
        assert admin_auth.read(token) is None


def test_short_secret_is_refused(app):
    app.config["ADMIN_SESSION_SECRET"] = "short"
    with app.app_context(), pytest.raises(admin_auth.NotConfigured):
        admin_auth.issue(ADMIN)


def test_google_email_checks(app):
    with app.app_context():
        ok = lambda token: {"email": "Founder@Example.com", "email_verified": True}  # noqa: E731
        assert admin_auth.email_from_google("t", verify=ok) == ADMIN
        with pytest.raises(admin_auth.NotAllowed):
            admin_auth.email_from_google("t", verify=lambda t: {"email": "stranger@gmail.com", "email_verified": True})
        with pytest.raises(admin_auth.NotAllowed):
            admin_auth.email_from_google("t", verify=lambda t: {"email": ADMIN, "email_verified": False})


def test_session_route(app, client, monkeypatch):
    claims = {"email": ADMIN, "email_verified": True}
    monkeypatch.setattr(admin_auth, "_verify_google", lambda credential: claims)
    response = client.post("/admin/session", json={"credential": "google-id-token"}, headers={"Origin": SITE})
    assert response.status_code == 200
    token = response.get_json()["token"]
    me = client.get("/admin/me", headers={"Authorization": f"Bearer {token}", "Origin": SITE})
    assert me.get_json() == {"email": ADMIN}

    claims["email"] = "stranger@gmail.com"
    assert client.post("/admin/session", json={"credential": "x"}, headers={"Origin": SITE}).status_code == 403

    def bad(credential):
        raise ValueError("Token expired")

    monkeypatch.setattr(admin_auth, "_verify_google", bad)
    assert client.post("/admin/session", json={"credential": "x"}, headers={"Origin": SITE}).status_code == 401
    assert client.post("/admin/session", json={}, headers={"Origin": SITE}).status_code == 400


def test_admin_routes_need_a_pass_and_our_site(app, client):
    assert client.get("/admin/me").status_code == 401
    assert client.get("/admin/me", headers={"Authorization": "Bearer junk"}).status_code == 401
    assert client.get("/admin/products", headers={"Origin": SITE}).status_code == 401
    assert client.get("/admin/logos", headers={**auth(app), "Origin": "https://evil.example"}).status_code == 403


def test_admin_preflight_allows_the_authorization_header(client):
    response = client.options(
        "/admin/me",
        headers={"Origin": SITE, "Access-Control-Request-Method": "GET", "Access-Control-Request-Headers": "Authorization"},
    )
    assert response.headers.get("Access-Control-Allow-Origin") == SITE
    assert "authorization" in response.headers.get("Access-Control-Allow-Headers", "").lower()


# --- Visits ----------------------------------------------------------------------------------


@pytest.mark.parametrize(
    "utm, ref, expected",
    [
        ("LinkedIn Post!", "", "linkedin-post"),
        ("", "www.linkedin.com", "linkedin"),
        ("", "lnkd.in", "linkedin"),
        ("", "www.google.co.uk", "google"),
        ("", "t.co", "x"),
        ("", "vitaprep.org", "direct"),
        ("", "", "direct"),
        ("", "some-blog.net", "other"),
        ("", "notgoogle.com", "other"),
    ],
)
def test_visit_source(utm, ref, expected):
    assert visits.source(utm, ref) == expected


def test_visit_landing_and_counters():
    assert visits.landing("/") == "home"
    assert visits.landing("/resources/playbook") == "resources"
    assert visits.landing("/admin") == "other"
    found = visits.counters("linkedin", "Krissh Post 1", "", "/faq")
    assert found == {("total",): 1, ("source", "linkedin"): 1, ("landing", "faq"): 1, ("campaign", "krissh-post-1"): 1}


@pytest.mark.parametrize(
    "ref, expected",
    [
        ("www.LinkedIn.com", "linkedin.com"),
        ("news.ycombinator.com", "news.ycombinator.com"),
        ("", ""),
        ("vitaprep.org", ""),
        ("www.vitaprep.org", ""),
        ("localhost", ""),
        ("not a host!", ""),
        ("a`b.com", ""),
        ("x" * 90 + ".com", ""),
    ],
)
def test_visit_referrer(ref, expected):
    assert visits.referrer(ref) == expected
    if expected:
        assert visits.counters("", "", ref, "/")[("referrer", expected)] == 1


def test_visit_route_counts_and_skips_bots(app, client):
    body = json.dumps({"path": "/", "ref": "www.linkedin.com", "utm_source": "", "utm_campaign": ""})
    browser = {"Origin": SITE, "User-Agent": "Mozilla/5.0", "Content-Type": "text/plain"}
    assert client.post("/site/visit", data=body, headers=browser).status_code == 204
    (collection, day, counters), = app.store.increments
    assert collection == "visits" and counters[("source", "linkedin")] == 1
    assert counters[("referrer", "linkedin.com")] == 1
    client.post("/site/visit", data=body, headers={**browser, "User-Agent": "Googlebot/2.1"})
    client.post("/site/visit", data="not json", headers=browser)
    assert len(app.store.increments) == 1
    assert client.post("/site/visit", data=body, headers={**browser, "Origin": "https://evil.example"}).status_code == 403


def test_summarize():
    keys = ["2026-12-28", "2026-12-29"]
    docs = {"2026-12-29": {"total": 3, "source": {"linkedin": 2, "direct": 1}, "landing": {"home": 3}}}
    out = visits.summarize(docs, keys)
    assert out["total"] == 3 and [d["total"] for d in out["days"]] == [0, 3]
    assert out["source"][0] == {"name": "linkedin", "count": 2}


def test_analytics_route(app, client):
    app.store.docs[("visits", visits.day_key())] = {"total": 5, "source": {"google": 5}}
    data = client.get("/admin/analytics?days=7", headers=auth(app)).get_json()
    assert len(data["days"]) == 7 and data["total"] == 5


# --- Subscribers -----------------------------------------------------------------------------


def test_subscriber_counts():
    rows = [
        ["Signed up (UTC)", "Email", "List", "Source"],
        ["2026-12-28 10:00", "a@x.com", "checklist", "hero"],
        ["2026-12-28 11:00", "A@x.com", "checklist", "router"],  # same person again
        ["2026-12-01 09:00", "a@x.com", "playbook", "product"],
        ["2026-11-01 09:00", "b@x.com", "checklist", "hero"],
        ["2026-12-27 09:00", "gone@x.com", "checklist", "hero"],
    ]
    now = datetime(2026, 12, 29, tzinfo=timezone.utc)
    out = subscribers.counts(rows, [unsubscribe.address_id("gone@x.com")], now)
    assert out["total"] == 2
    assert out["lists"] == {"checklist": 2, "playbook": 1}
    assert out["unsubscribed"] == 1
    # a@x.com first signed up on 12-01 (28 days ago), b@x.com on 11-01
    assert out["new7"] == 0 and out["new30"] == 1
    assert subscribers.counts([], [], now)["total"] == 0


def test_overview_survives_a_sheet_failure(app, client, monkeypatch):
    def broken():
        raise OSError("Sheets down")

    monkeypatch.setattr(subscribers, "_rows", broken)
    data = client.get("/admin/overview", headers=auth(app)).get_json()
    assert data["subscribers"] is None and data["visits"]["total"] == 0


# --- Logos -----------------------------------------------------------------------------------


def upload(client, app, data=PNG, name="Cornell"):
    return client.post(
        "/admin/logos",
        data={"name": name, "file": (io.BytesIO(data), "logo.png")},
        headers=auth(app),
        content_type="multipart/form-data",
    )


def test_logo_add_list_reorder_remove(app, client):
    first = upload(client, app).get_json()["logo"]
    second = upload(client, app, name="Duke").get_json()["logo"]
    assert first["url"].startswith("https://storage.googleapis.com/vitaprep-site-assets/logos/")
    (bucket, name), = [k for k in app.bucket.files if k[1].endswith(first["id"] + ".png")]
    assert app.bucket.files[(bucket, name)][1] == "image/png"

    public = client.get("/site/logos", headers={"Origin": SITE})
    assert [l["name"] for l in public.get_json()["logos"]] == ["Cornell", "Duke"]
    assert public.headers["Cache-Control"] == "public, max-age=60"

    ids = [second["id"], first["id"]]
    assert client.post("/admin/logos/order", json={"ids": ids}, headers=auth(app)).status_code == 200
    assert [l["name"] for l in client.get("/admin/logos", headers=auth(app)).get_json()["logos"]] == ["Duke", "Cornell"]
    assert client.post("/admin/logos/order", json={"ids": ids[:1]}, headers=auth(app)).status_code == 409

    assert client.delete(f"/admin/logos/{first['id']}", headers=auth(app)).status_code == 200
    assert not any(first["id"] in k[1] for k in app.bucket.files)
    assert client.delete(f"/admin/logos/{first['id']}", headers=auth(app)).status_code == 404


def test_logo_checks(app, client):
    assert upload(client, app, data=b"<svg onload=alert(1)>").status_code == 400
    assert upload(client, app, data=PNG + b"0" * admin_logos.MAX_IMAGE_BYTES).status_code == 413
    assert upload(client, app, name="").status_code == 400
    webp = b"RIFF\x00\x00\x00\x00WEBPVP8 " + b"0" * 50
    assert upload(client, app, data=webp).status_code == 201
    app.config["SITE_ASSETS_BUCKET"] = ""
    assert upload(client, app).status_code == 503


# --- Products --------------------------------------------------------------------------------


def make_product(pid="prod_ABC123", name="Teardown", amount=1900, metadata=None, link=""):
    price = SimpleNamespace(id="price_1", unit_amount=amount, currency="usd")
    meta = dict(metadata or {})
    if link:
        meta.update(payment_link_url=link, payment_link_id="plink_1")
    return SimpleNamespace(id=pid, name=name, description="", active=True, default_price=price, metadata=meta, created=1)


class FakeStripe:
    def __init__(self):
        self.products_by_id = {"prod_ABC123": make_product()}
        self.calls = []
        self.error = None
        outer = self

        class Products:
            def list(self, params):
                outer._check()
                return SimpleNamespace(data=list(outer.products_by_id.values()), has_more=False)

            def retrieve(self, pid, params=None):
                outer._check()
                if pid not in outer.products_by_id:
                    raise stripe.InvalidRequestError("No such product", "id", http_status=404)
                return outer.products_by_id[pid]

            def create(self, params):
                outer._check()
                outer.calls.append(("create", params))
                product = make_product("prod_NEW999", params["name"], params["default_price_data"]["unit_amount"], params["metadata"])
                outer.products_by_id[product.id] = product
                return product

            def update(self, pid, params):
                outer.calls.append(("update", pid, params))
                product = outer.products_by_id[pid]
                if "metadata" in params:
                    product.metadata = {**product.metadata, **params["metadata"]}
                if "active" in params:
                    product.active = params["active"]
                return product

        class Links:
            def create(self, params):
                outer.calls.append(("link", params))
                return SimpleNamespace(id="plink_9", url="https://buy.stripe.com/test_9")

            def update(self, lid, params):
                outer.calls.append(("link-update", lid, params))

        self.products, self.payment_links = Products(), Links()

    def _check(self):
        if self.error:
            raise self.error


@pytest.fixture
def fake_stripe(monkeypatch):
    fake = FakeStripe()
    monkeypatch.setattr(catalog, "_client", lambda client=None: client or fake)
    return fake


def create(client, app, **fields):
    form = {"name": "Duke Teardown", "description": "", "price": "24.50", "kind": "none", **fields}
    return client.post("/admin/products", data=form, headers=auth(app), content_type="multipart/form-data")


def test_list_and_lookup(app, client, fake_stripe):
    products = client.get("/admin/products", headers=auth(app)).get_json()["products"]
    assert products[0]["price"] == {"amount": 1900, "currency": "usd", "id": "price_1"}
    assert client.get("/admin/products/prod_ABC123", headers=auth(app)).status_code == 200
    assert client.get("/admin/products/prod_MISSING1", headers=auth(app)).status_code == 404
    assert client.get("/admin/products/not-an-id", headers=auth(app)).status_code == 400


def test_create_with_link(app, client, fake_stripe):
    response = create(client, app, kind="essay-review")
    assert response.status_code == 201
    product = response.get_json()["product"]
    assert product["link"] == "https://buy.stripe.com/test_9" and product["kind"] == "essay-review"
    created = next(c[1] for c in fake_stripe.calls if c[0] == "create")
    assert created["default_price_data"] == {"currency": "usd", "unit_amount": 2450}
    link = next(c[1] for c in fake_stripe.calls if c[0] == "link")
    assert link["after_completion"]["type"] == "hosted_confirmation"


def test_create_pdf_upload_and_name(app, client, fake_stripe):
    pdf = (io.BytesIO(b"%PDF-1.7 hello"), "guide.pdf")
    product = create(client, app, kind="pdf", pdf=pdf).get_json()["product"]
    assert product["pdf"].startswith("products/duke-teardown-") and product["pdf"].endswith(".pdf")
    assert ("vitaprep-pdfs", product["pdf"]) in app.bucket.files
    assert create(client, app, kind="pdf", pdf_name="why-nyu.pdf").status_code == 201
    assert create(client, app, kind="pdf", pdf_name="../secret.pdf").status_code == 400
    assert create(client, app, kind="pdf", pdf=(io.BytesIO(b"not a pdf"), "x.pdf")).status_code == 400


@pytest.mark.parametrize("price", ["", "0.10", "abc", "100000", "-5"])
def test_create_price_checks(app, client, fake_stripe, price):
    assert create(client, app, price=price).status_code == 400


def test_link_keeps_existing_and_archive(app, client, fake_stripe):
    fake_stripe.products_by_id["prod_ABC123"] = make_product(link="https://buy.stripe.com/old")
    product = client.post("/admin/products/prod_ABC123/link", headers=auth(app)).get_json()["product"]
    assert product["link"] == "https://buy.stripe.com/old"
    assert not any(c[0] == "link" for c in fake_stripe.calls)
    assert client.post("/admin/products/prod_ABC123/archive", headers=auth(app)).status_code == 200
    assert ("link-update", "plink_1", {"active": False}) in fake_stripe.calls
    assert fake_stripe.products_by_id["prod_ABC123"].active is False


def test_stripe_permission_error_explains_the_fix(app, client, fake_stripe):
    fake_stripe.error = stripe.PermissionError("nope")
    response = client.get("/admin/products", headers=auth(app))
    assert response.status_code == 503 and "write access" in response.get_json()["error"]


def test_product_routes_need_a_pass(client, fake_stripe):
    assert client.post("/admin/products", data={}, headers={"Origin": SITE}).status_code == 401


# --- Firestore helpers -----------------------------------------------------------------------


def test_field_paths_are_quoted():
    assert firestore._field_path(("source", "linkedin")) == "source.linkedin"
    assert firestore._field_path(("campaign", "krissh-post")) == "campaign.`krissh-post`"
    with pytest.raises(ValueError):
        firestore._field_path(("source", "a`b"))


def test_increment_request(app):
    sent = {}

    class Session:
        def post(self, url, json, timeout):
            sent.update(url=url, body=json)
            return SimpleNamespace(raise_for_status=lambda: None)

    app.config["FIRESTORE_PROJECT_ID"] = "proj"
    with app.app_context():
        REAL_INCREMENT("visits", "2026-12-29", {("total",): 1, ("source", "x-y"): 1}, session=Session())
    assert sent["url"].endswith("/projects/proj/databases/(default)/documents:commit")
    transform = sent["body"]["writes"][0]["transform"]
    assert transform["document"] == "projects/proj/databases/(default)/documents/visits/2026-12-29"
    assert [t["fieldPath"] for t in transform["fieldTransforms"]] == ["total", "source.`x-y`"]
