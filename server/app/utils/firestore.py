"""
Minimal Firestore access over its REST API, as the server's own Google identity.

Only the server uses this database; browsers have no access to it. Values are
stored as strings and integers only.
"""
from urllib.parse import quote

from flask import current_app

from app.utils import google_api

API = "https://firestore.googleapis.com/v1"


def _url(collection, doc_id=None):
    project = current_app.config.get("FIRESTORE_PROJECT_ID") or google_api.project_id()
    url = f"{API}/projects/{quote(project, safe='')}/databases/(default)/documents/{quote(collection, safe='')}"
    return f"{url}/{quote(doc_id, safe='')}" if doc_id else url


def _encode(fields):
    out = {}
    for key, value in fields.items():
        if isinstance(value, bool) or not isinstance(value, (int, str)):
            raise TypeError(f"{key}: only str and int are stored")
        out[key] = {"integerValue": str(value)} if isinstance(value, int) else {"stringValue": value}
    return out


def _decode(fields):
    out = {}
    for key, value in fields.items():
        if "integerValue" in value:
            out[key] = int(value["integerValue"])
        elif "stringValue" in value:
            out[key] = value["stringValue"]
    return out


def create(collection, doc_id, fields, session=None):
    """Create the document. False if it already exists (creation is all-or-nothing)."""
    session = session or google_api.session()
    response = session.post(
        _url(collection), params={"documentId": doc_id}, json={"fields": _encode(fields)}, timeout=10
    )
    if response.status_code == 409:
        return False
    response.raise_for_status()
    return True


def get(collection, doc_id, session=None):
    """The document's fields, or None if there is no such document."""
    session = session or google_api.session()
    response = session.get(_url(collection, doc_id), timeout=10)
    if response.status_code == 404:
        return None
    response.raise_for_status()
    return _decode(response.json().get("fields", {}))


def update(collection, doc_id, fields, session=None):
    """Set these fields on an existing document, leaving its other fields alone."""
    session = session or google_api.session()
    response = session.patch(
        _url(collection, doc_id),
        params=[("updateMask.fieldPaths", key) for key in fields]
        + [("currentDocument.exists", "true")],
        json={"fields": _encode(fields)},
        timeout=10,
    )
    response.raise_for_status()


def delete(collection, doc_id, session=None):
    session = session or google_api.session()
    response = session.delete(_url(collection, doc_id), timeout=10)
    if response.status_code != 404:
        response.raise_for_status()
