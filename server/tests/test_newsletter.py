"""Tests for send_newsletter.py, with Google and Gmail faked."""
import sys

import pytest

import send_newsletter as nl
from app.config import mail
from app.utils import unsubscribe
from tests.test_signup_and_essay import FakeStore

ROWS = [
    ["Signed up (UTC)", "Email", "List", "Source"],
    ["2027-01-01 10:00", "a@example.com", "checklist", "hero"],
    ["2027-01-01 10:01", "B@example.com", "checklist", "router"],
    ["2027-01-01 10:02", "b@example.com", "checklist", "product"],  # same person, different case
    ["2027-01-01 10:03", "c@example.com", "playbook", "product"],
    ["2027-01-01 10:04", "gone@example.com", "checklist", "hero"],
    ["short row"],
]
SETTINGS = {
    "EMAIL_ADDRESS": "vitaprep.service@gmail.com",
    "EMAIL_PASSWORD": "x",
    "INTAKE_SHEET_ID": "sheet-1",
    "UNSUBSCRIBE_SECRET": "s",
    "MAILING_ADDRESS": "PO Box 1, Newark, NJ",
}


@pytest.fixture
def run(monkeypatch, tmp_path, capsys):
    store = FakeStore()
    for name in ("create", "get", "update", "delete"):
        monkeypatch.setattr(nl.firestore, name, getattr(store, name))
        monkeypatch.setattr(unsubscribe.firestore, name, getattr(store, name))
    monkeypatch.setattr(nl.google_api, "session", lambda: None)
    settings = dict(SETTINGS)
    monkeypatch.setattr(nl, "live_settings", lambda session: settings)
    monkeypatch.setattr(nl.sheets, "read_rows", lambda sheet_id, tab: ROWS)
    monkeypatch.setattr(nl.time, "sleep", lambda s: None)
    original = nl.make_app

    def make_app(s):
        app = original(s)
        app.config["MAIL_SUPPRESS_SEND"] = True
        mail.init_app(app)
        return app

    monkeypatch.setattr(nl, "make_app", make_app)
    body = tmp_path / "news.txt"
    body.write_text("Deadlines are coming up.", encoding="utf-8")

    def go(*extra):
        monkeypatch.setattr(sys, "argv", ["send_newsletter.py", str(body), "--subject", "Hello", "--campaign", "c1", *extra])
        app_box = {}
        real = nl.make_app

        def capture(s):
            app_box["app"] = real(s)
            return app_box["app"]

        monkeypatch.setattr(nl, "make_app", capture)
        sent = []
        from flask_mail import email_dispatched

        def record(app, message=None, **kw):
            sent.append(message)

        email_dispatched.connect(record)
        try:
            nl.main()
        finally:
            email_dispatched.disconnect(record)
            monkeypatch.setattr(nl, "make_app", real)
        return sent, capsys.readouterr().out

    go.store, go.settings = store, settings
    return go


def unsubscribe_address(run, address):
    run.store.docs[(unsubscribe.COLLECTION, unsubscribe.address_id(address))] = {"at": 1}


def test_dry_run_sends_nothing_and_shows_the_email(run):
    unsubscribe_address(run, "gone@example.com")
    sent, out = run()
    assert sent == []
    assert "3 addresses, 1 unsubscribed, 0 already sent 'c1', 2 to go" in out
    assert "Deadlines are coming up." in out and "/unsubscribe/" in out and "PO Box 1" in out


def test_send_reaches_each_subscriber_once_with_their_own_link(run):
    unsubscribe_address(run, "gone@example.com")
    sent, out = run("--send")
    assert [m.recipients for m in sent] == [["a@example.com"], ["B@example.com"]]
    for m in sent:
        u = unsubscribe.address_id(m.recipients[0])
        assert f"/unsubscribe/{u}" in m.body and f"k={u}" in m.extra_headers["List-Unsubscribe"]
        assert ">Unsubscribe</a>" in m.html and "Deadlines are coming up.</p>" in m.html
        assert "The Vita Prep Team" in m.html and "The Vita Prep Team" in m.body
        assert m.extra_headers["List-Unsubscribe-Post"] == "List-Unsubscribe=One-Click"
    assert "Done: sent 2." in out

    sent_again, out = run("--send")
    assert sent_again == [] and "2 already sent 'c1', 0 to go" in out


def test_limit_spreads_a_send_over_runs(run):
    sent, out = run("--send", "--limit", "1")
    assert len(sent) == 1 and "2 still to go" in out
    sent, _ = run("--send", "--limit", "5")
    assert len(sent) == 2


def test_other_lists(run):
    sent, _ = run("--send", "--list", "playbook")
    assert [m.recipients for m in sent] == [["c@example.com"]]
    sent, _ = run("--send", "--list", "all", "--campaign", "c2")
    assert len(sent) == 4


def test_test_copy_goes_only_to_you(run):
    sent, out = run("--test-to", "me@example.com")
    assert [m.recipients for m in sent] == [["me@example.com"]] and sent[0].subject == "[TEST] Hello"
    assert run.store.docs == {}  # a test doesn't count as sending the campaign


def test_refuses_without_unsubscribe_links(run):
    del run.settings["UNSUBSCRIBE_SECRET"]
    with pytest.raises(SystemExit):
        run("--send")


def test_sends_without_an_address_but_reminds(run):
    del run.settings["MAILING_ADDRESS"]
    sent, out = run("--send")
    assert len(sent) == 3 and "Reminder: MAILING_ADDRESS isn't set" in out
    assert "Vita Prep," not in sent[0].body and "/unsubscribe/" in sent[0].body


def test_test_copy_works_before_the_address_is_set(run):
    del run.settings["MAILING_ADDRESS"]
    sent, out = run("--test-to", "me@example.com")
    assert len(sent) == 1 and "Reminder: MAILING_ADDRESS isn't set" in out
