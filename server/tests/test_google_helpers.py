"""Tests for the request shapes sent to the Sheets and Firestore REST APIs."""
import pytest
from flask import Flask

from app.utils import firestore, sheets


class Response:
    def __init__(self, status=200, body=None):
        self.status_code, self._body = status, body or {}
        self.ok = 200 <= status < 300

    def json(self):
        return self._body

    def raise_for_status(self):
        if not self.ok:
            raise RuntimeError(self.status_code)


class Recorder:
    def __init__(self, responses):
        self.responses, self.calls = list(responses), []

    def _next(self, method, url, kwargs):
        self.calls.append((method, url, kwargs))
        return self.responses.pop(0)

    def get(self, url, **kwargs):
        return self._next("GET", url, kwargs)

    def post(self, url, **kwargs):
        return self._next("POST", url, kwargs)

    def patch(self, url, **kwargs):
        return self._next("PATCH", url, kwargs)

    def delete(self, url, **kwargs):
        return self._next("DELETE", url, kwargs)


@pytest.fixture(autouse=True)
def clear_caches():
    sheets._has_header.clear()
    sheets._has_tab.clear()


def test_named_tab_is_created_once_then_appended_to():
    s = Recorder([
        Response(body={"sheets": [{"properties": {"title": "Sheet1"}}]}),  # tab list
        Response(),  # addSheet
        Response(body={}),  # A1 empty
        Response(),  # append
        Response(),  # second append: no checks
    ])
    sheets.append_row("sheet-1", ["H"], ["a"], session=s, tab="Email list")
    sheets.append_row("sheet-1", ["H"], ["b"], session=s, tab="Email list")

    methods = [(m, url.split("/spreadsheets/")[1]) for m, url, _ in s.calls]
    assert methods == [
        ("GET", "sheet-1"),
        ("POST", "sheet-1:batchUpdate"),
        ("GET", "sheet-1/values/%27Email%20list%27!A1:A1"),
        ("POST", "sheet-1/values/%27Email%20list%27!A1:append"),
        ("POST", "sheet-1/values/%27Email%20list%27!A1:append"),
    ]
    assert s.calls[1][2]["json"] == {"requests": [{"addSheet": {"properties": {"title": "Email list"}}}]}
    assert s.calls[3][2]["json"] == {"values": [["H"], ["a"]]}
    assert s.calls[4][2]["json"] == {"values": [["b"]]}


def test_existing_tab_is_not_recreated():
    s = Recorder([Response(body={"sheets": [{"properties": {"title": "Email list"}}]}), Response(body={"values": [["H"]]}), Response()])
    sheets.append_row("sheet-1", ["H"], ["a"], session=s, tab="Email list")
    assert [m for m, _, _ in s.calls] == ["GET", "GET", "POST"]


@pytest.fixture
def app_ctx():
    app = Flask(__name__)
    app.config["FIRESTORE_PROJECT_ID"] = "proj"
    with app.app_context():
        yield


def test_firestore_create_get_update_delete(app_ctx):
    s = Recorder([Response(), Response(409), Response(body={"fields": {"n": {"integerValue": "3"}, "s": {"stringValue": "x"}}}), Response(), Response(404)])
    assert firestore.create("signups", "abc", {"n": 1, "s": "x"}, session=s) is True
    assert firestore.create("signups", "abc", {"n": 1}, session=s) is False
    assert firestore.get("signups", "abc", session=s) == {"n": 3, "s": "x"}
    firestore.update("signups", "abc", {"n": 4}, session=s)
    firestore.delete("signups", "gone", session=s)

    method, url, kwargs = s.calls[0]
    assert url.endswith("/projects/proj/databases/(default)/documents/signups")
    assert kwargs["params"] == {"documentId": "abc"}
    assert kwargs["json"] == {"fields": {"n": {"integerValue": "1"}, "s": {"stringValue": "x"}}}
    assert ("currentDocument.exists", "true") in s.calls[3][2]["params"]


def test_firestore_get_missing_is_none(app_ctx):
    assert firestore.get("signups", "nope", session=Recorder([Response(404)])) is None


def test_firestore_refuses_other_types(app_ctx):
    with pytest.raises(TypeError):
        firestore.create("signups", "a", {"flag": True}, session=Recorder([]))
