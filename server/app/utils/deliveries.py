"""
Remembers which Stripe checkouts have had their PDFs emailed.

Stripe may send the same event more than once, and retries when we fail, so each
checkout gets a Firestore document (collection `purchases`, id = Checkout Session id)
before anything is sent. Creating a document is all-or-nothing in Firestore, so two
copies of an event can't both send. Only the server reads or writes these documents,
with its own Google identity; they hold no personal details.

status "sending": an email is being sent now (or a send crashed part-way)
status "sent":    done; repeats of the event are ignored
"""
import time
from urllib.parse import quote

from flask import current_app

from app.utils import google_api

API = "https://firestore.googleapis.com/v1"
COLLECTION = "purchases"
# A "sending" record older than this is from a send that crashed; another attempt may take over
STALE_AFTER_SECONDS = 15 * 60


class InProgress(Exception):
    """Another attempt is sending this checkout's email right now. Try again later."""


def _url(doc_id=None):
    project = current_app.config.get("FIRESTORE_PROJECT_ID") or google_api.project_id()
    url = f"{API}/projects/{quote(project, safe='')}/databases/(default)/documents/{COLLECTION}"
    return f"{url}/{quote(doc_id, safe='')}" if doc_id else url


def _fields(status):
    return {"status": {"stringValue": status}, "updatedAt": {"integerValue": str(int(time.time()))}}


def claim(checkout_id, session=None):
    """
    Reserve this checkout for sending. True: go ahead and send. False: it was already sent.
    Raises InProgress if another attempt is sending it right now.
    """
    session = session or google_api.session()
    created = session.post(_url(), params={"documentId": checkout_id}, json={"fields": _fields("sending")}, timeout=10)
    if created.ok:
        return True
    if created.status_code != 409:  # 409: the document already exists
        created.raise_for_status()

    existing = session.get(_url(checkout_id), timeout=10)
    existing.raise_for_status()
    doc = existing.json()
    fields = doc.get("fields", {})
    if fields.get("status", {}).get("stringValue") == "sent":
        return False

    updated_at = int(fields.get("updatedAt", {}).get("integerValue", "0"))
    if time.time() - updated_at < STALE_AFTER_SECONDS:
        raise InProgress(checkout_id)

    # Take over a stale record, but only if nobody changed it since we read it
    taken = session.patch(
        _url(checkout_id),
        params=[
            ("updateMask.fieldPaths", "status"),
            ("updateMask.fieldPaths", "updatedAt"),
            ("currentDocument.updateTime", doc["updateTime"]),
        ],
        json={"fields": _fields("sending")},
        timeout=10,
    )
    if taken.ok:
        return True
    if taken.status_code in (400, 409, 412):  # someone else got there first
        raise InProgress(checkout_id)
    taken.raise_for_status()


def mark_sent(checkout_id, session=None):
    session = session or google_api.session()
    response = session.patch(
        _url(checkout_id),
        params=[("updateMask.fieldPaths", "status"), ("updateMask.fieldPaths", "updatedAt")],
        json={"fields": _fields("sent")},
        timeout=10,
    )
    response.raise_for_status()


def release(checkout_id, session=None):
    """Forget a claim after a failed send, so Stripe's retry can try again."""
    session = session or google_api.session()
    response = session.delete(_url(checkout_id), timeout=10)
    if response.status_code != 404:
        response.raise_for_status()
