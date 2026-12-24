"""
Adds interest-form submissions to a Google Sheet, one row each.

Signs in as the server's own Google identity (the Cloud Run service account), so there
is no key file. To set up: share the sheet with that account as an Editor, turn on the
Google Sheets API in the Google Cloud project, and set INTAKE_SHEET_ID on Cloud Run.
Rows go into the first tab; a header row is written first if the tab is empty.
"""
import threading
from urllib.parse import quote

API = "https://sheets.googleapis.com/v4/spreadsheets"
SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]

_session = None
_session_lock = threading.Lock()
# Sheets we have already checked for a header row, so we only check once per instance
_has_header = set()


def _default_session():
    """An HTTP session that adds the server's Google access token to each request."""
    global _session
    with _session_lock:
        if _session is None:
            import google.auth
            from google.auth.transport.requests import AuthorizedSession

            credentials, _ = google.auth.default(scopes=SCOPES)
            _session = AuthorizedSession(credentials)
        return _session


def append_row(sheet_id, header, row, session=None):
    """Append `row` to the first tab of the sheet, writing `header` first if the tab is empty."""
    session = session or _default_session()
    base = f"{API}/{quote(sheet_id, safe='')}/values"

    rows = [row]
    if sheet_id not in _has_header:
        first = session.get(f"{base}/A1:A1", timeout=10)
        first.raise_for_status()
        if not first.json().get("values"):
            rows = [header, row]
        _has_header.add(sheet_id)

    response = session.post(
        f"{base}/A1:append",
        # RAW stores answers exactly as typed: text like "=SUM(...)" stays text, never a formula
        params={"valueInputOption": "RAW", "insertDataOption": "INSERT_ROWS"},
        json={"values": rows},
        timeout=10,
    )
    response.raise_for_status()
