"""
Minimal Firestore access over its REST API, as the server's own Google identity.

Only the server uses this database; browsers have no access to it. Values are
stored as strings and integers only; counters (increment) may sit in nested maps.
"""
import re
from urllib.parse import quote

from flask import current_app

from app.utils import google_api

API = "https://firestore.googleapis.com/v1"


def _project():
    return current_app.config.get("FIRESTORE_PROJECT_ID") or google_api.project_id()


def _root():
    return f"projects/{_project()}/databases/(default)/documents"


def _url(collection, doc_id=None):
    url = f"{API}/projects/{quote(_project(), safe='')}/databases/(default)/documents/{quote(collection, safe='')}"
    return f"{url}/{quote(doc_id, safe='')}" if doc_id else url


def _name(collection, doc_id):
    """A document's full resource name, as Firestore's batch calls want it."""
    return f"{_root()}/{collection}/{doc_id}"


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
        elif "mapValue" in value:
            out[key] = _decode(value["mapValue"].get("fields", {}))
    return out


SIMPLE_FIELD = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")


def _field_path(parts):
    """A Firestore field path; segments that aren't plain identifiers go in backticks."""
    for part in parts:
        if not part or "`" in part or "\\" in part:
            raise ValueError(f"bad field name: {part!r}")
    return ".".join(p if SIMPLE_FIELD.match(p) else f"`{p}`" for p in parts)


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


def list_ids(collection, session=None):
    """The ids of every document in the collection."""
    session = session or google_api.session()
    ids, token = [], None
    while True:
        params = {"pageSize": 300, "mask.fieldPaths": "__name__"}
        if token:
            params["pageToken"] = token
        response = session.get(_url(collection), params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        ids += [doc["name"].rsplit("/", 1)[1] for doc in data.get("documents", [])]
        token = data.get("nextPageToken")
        if not token:
            return ids


def list_all(collection, session=None):
    """Every document in the collection, as {id: fields}."""
    session = session or google_api.session()
    docs, token = {}, None
    while True:
        params = {"pageSize": 300}
        if token:
            params["pageToken"] = token
        response = session.get(_url(collection), params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        for doc in data.get("documents", []):
            docs[doc["name"].rsplit("/", 1)[1]] = _decode(doc.get("fields", {}))
        token = data.get("nextPageToken")
        if not token:
            return docs


def get_many(collection, doc_ids, session=None):
    """{id: fields} for the documents that exist, in one request."""
    if not doc_ids:
        return {}
    session = session or google_api.session()
    response = session.post(
        f"{API}/{_root()}:batchGet", json={"documents": [_name(collection, i) for i in doc_ids]}, timeout=10
    )
    response.raise_for_status()
    found = {}
    for item in response.json():
        doc = item.get("found")
        if doc:
            found[doc["name"].rsplit("/", 1)[1]] = _decode(doc.get("fields", {}))
    return found


def increment(collection, doc_id, counters, session=None):
    """
    Add to counters in one atomic write, creating the document and fields as needed.
    counters maps a field path, given as a tuple of names (e.g. ("source", "linkedin")), to the amount.
    """
    session = session or google_api.session()
    transforms = [
        {"fieldPath": _field_path(path), "increment": {"integerValue": str(amount)}}
        for path, amount in counters.items()
    ]
    response = session.post(
        f"{API}/{_root()}:commit",
        json={"writes": [{"transform": {"document": _name(collection, doc_id), "fieldTransforms": transforms}}]},
        timeout=10,
    )
    response.raise_for_status()
