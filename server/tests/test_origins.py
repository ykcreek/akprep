"""Only vitaprep.org and the staging site may call the interest form from a browser."""
import pytest

from app import create_app
from app.config import mail
from app.routes import interest_form as form_route
from tests.test_interest_form import VALID

ALLOWED = ["https://vitaprep.org", "https://vitaprep-staging.web.app"]


@pytest.fixture
def client(monkeypatch):
    monkeypatch.delenv("ALLOWED_ORIGINS", raising=False)
    monkeypatch.setenv("EMAIL_ADDRESS", "inbox@example.com")
    monkeypatch.setenv("INTAKE_SHEET_ID", "")
    app = create_app()
    app.config["TESTING"] = True
    mail.init_app(app)  # pick up TESTING, so emails are recorded, not sent
    form_route.limiter._hits.clear()
    return app.test_client()


def submit(client, origin):
    headers = {"Origin": origin} if origin else {}
    with mail.record_messages() as outbox:
        res = client.post("/interest-form/submit-form", json=VALID, headers=headers)
    return res, outbox


def test_default_list_is_our_two_sites(client):
    assert client.application.config["ALLOWED_ORIGINS"] == ALLOWED


@pytest.mark.parametrize("origin", ALLOWED)
def test_our_sites_can_submit(client, origin):
    res, outbox = submit(client, origin)
    assert res.status_code == 200 and len(outbox) == 1
    assert res.headers["Access-Control-Allow-Origin"] == origin


@pytest.mark.parametrize("origin", ["https://evil.example", "http://vitaprep.org", "https://vitaprep.org.evil.example", "null"])
def test_other_sites_are_refused(client, origin):
    res, outbox = submit(client, origin)
    assert res.status_code == 403 and outbox == []
    assert "Access-Control-Allow-Origin" not in res.headers


def test_preflight_from_other_site_gets_no_cors_permission(client):
    res = client.options(
        "/interest-form/submit-form",
        headers={"Origin": "https://evil.example", "Access-Control-Request-Method": "POST"},
    )
    assert "Access-Control-Allow-Origin" not in res.headers


def test_preflight_from_our_site_is_allowed(client):
    res = client.options(
        "/interest-form/submit-form",
        headers={"Origin": "https://vitaprep.org", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type"},
    )
    assert res.headers["Access-Control-Allow-Origin"] == "https://vitaprep.org"


def test_list_can_be_changed_by_setting(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", "https://www.vitaprep.org, https://vitaprep.org/")
    app = create_app()
    assert app.config["ALLOWED_ORIGINS"] == ["https://www.vitaprep.org", "https://vitaprep.org"]


def test_stripe_webhook_gets_no_cors_headers(client):
    res = client.post("/stripe/webhook", data="{}", headers={"Origin": "https://vitaprep.org"})
    assert "Access-Control-Allow-Origin" not in res.headers
