"""Tests for the Firestore records that stop a PDF being emailed twice."""
import copy
import time

import pytest
from flask import Flask

from app.utils import deliveries


class Response:
    def __init__(self, status, body=None):
        self.status_code = status
        self.ok = 200 <= status < 300
        self._body = body or {}

    def json(self):
        return self._body

    def raise_for_status(self):
        if not self.ok:
            raise RuntimeError(self.status_code)


class FakeFirestore:
    """Just enough of Firestore's REST API: create-if-absent, read, conditional update, delete."""

    def __init__(self):
        self.docs = {}
        self.version = 0
        self.calls = []

    def _id(self, url):
        return url.rsplit("/", 1)[-1]

    def post(self, url, params, json, timeout):
        doc_id = params["documentId"]
        if doc_id in self.docs:
            return Response(409)
        self.version += 1
        self.docs[doc_id] = {"fields": json["fields"], "updateTime": f"v{self.version}"}
        return Response(200)

    def get(self, url, timeout):
        doc = self.docs.get(self._id(url))
        return Response(200, copy.deepcopy(doc)) if doc else Response(404)

    def patch(self, url, params, json, timeout):
        self.calls.append(("patch", params))
        doc = self.docs.get(self._id(url))
        precondition = dict(params).get("currentDocument.updateTime")
        if doc is None or (precondition and doc["updateTime"] != precondition):
            return Response(400)
        self.version += 1
        doc.update(fields=json["fields"], updateTime=f"v{self.version}")
        return Response(200)

    def delete(self, url, timeout):
        return Response(200) if self.docs.pop(self._id(url), None) else Response(404)

    def status(self, doc_id):
        return self.docs[doc_id]["fields"]["status"]["stringValue"]


@pytest.fixture
def db():
    app = Flask(__name__)
    app.config["FIRESTORE_PROJECT_ID"] = "test-project"
    with app.app_context():
        yield FakeFirestore()


def test_first_claim_wins_and_second_waits(db):
    assert deliveries.claim("cs_1", session=db) is True
    with pytest.raises(deliveries.InProgress):
        deliveries.claim("cs_1", session=db)


def test_sent_checkouts_are_not_sent_again(db):
    deliveries.claim("cs_1", session=db)
    deliveries.mark_sent("cs_1", session=db)
    assert db.status("cs_1") == "sent"
    assert deliveries.claim("cs_1", session=db) is False


def test_released_claim_can_be_claimed_again(db):
    deliveries.claim("cs_1", session=db)
    deliveries.release("cs_1", session=db)
    assert deliveries.claim("cs_1", session=db) is True


def test_releasing_a_missing_record_is_fine(db):
    deliveries.release("cs_missing", session=db)


def test_stale_claim_is_taken_over_only_if_unchanged(db, monkeypatch):
    deliveries.claim("cs_1", session=db)
    later = time.time() + deliveries.STALE_AFTER_SECONDS + 1
    monkeypatch.setattr(deliveries.time, "time", lambda: later)
    assert deliveries.claim("cs_1", session=db) is True
    # the takeover was conditional on the version we read
    assert ("currentDocument.updateTime", "v1") in db.calls[-1][1]


def test_stale_claim_changed_meanwhile_is_left_alone(db, monkeypatch):
    deliveries.claim("cs_1", session=db)
    later = time.time() + deliveries.STALE_AFTER_SECONDS + 1
    monkeypatch.setattr(deliveries.time, "time", lambda: later)

    real_get = db.get

    def get_then_someone_else_updates(url, timeout):
        response = real_get(url, timeout)
        db.docs["cs_1"]["updateTime"] = "changed"
        return response

    db.get = get_then_someone_else_updates
    with pytest.raises(deliveries.InProgress):
        deliveries.claim("cs_1", session=db)


def test_document_path_is_escaped(db):
    with Flask(__name__).app_context() as ctx:
        ctx.app.config["FIRESTORE_PROJECT_ID"] = "p"
        assert deliveries._url("a/b").endswith("/documents/purchases/a%2Fb")
