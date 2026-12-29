"""
Signed-in HTTP access to Google APIs (Sheets, Cloud Storage, Firestore).

Signs in as the server's own Google identity: on Cloud Run that is the service's
service account, so there is no key file. What it may touch is decided by the
permissions that account is given in Google Cloud.
"""
import threading

SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets",
    # Read the PDFs; write the site-assets bucket. Each bucket's own permissions still apply.
    "https://www.googleapis.com/auth/devstorage.read_write",
    "https://www.googleapis.com/auth/datastore",
]

_lock = threading.Lock()
_session = None
_project = None


def session():
    """An HTTP session that adds the server's Google access token to each request."""
    global _session, _project
    with _lock:
        if _session is None:
            import google.auth
            from google.auth.transport.requests import AuthorizedSession

            credentials, _project = google.auth.default(scopes=SCOPES)
            _session = AuthorizedSession(credentials)
        return _session


def project_id():
    """The Google Cloud project the server runs in."""
    session()
    return _project
