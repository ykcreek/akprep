"""
Adds interest-form submissions to a Google Sheet, one row each.

Signs in as the server's own Google identity (the Cloud Run service account), so there
is no key file. To set up: share the sheet with that account as an Editor, turn on the
Google Sheets API in the Google Cloud project, and set INTAKE_SHEET_ID on Cloud Run.
Rows go into the first tab; a header row is written first if the tab is empty.
"""
from urllib.parse import quote

from app.utils import google_api

API = "https://sheets.googleapis.com/v4/spreadsheets"

# Sheets we have already checked for a header row, so we only check once per instance
_has_header = set()


def _default_session():
    return google_api.session()


def append_row(sheet_id, header, row, session=None, tab=None):
    """
    Append `row` to a tab of the sheet (the first tab, or the one named `tab`, created if
    missing), writing `header` first if the tab is empty.
    """
    session = session or _default_session()
    base = f"{API}/{quote(sheet_id, safe='')}"
    prefix = ""
    if tab:
        _ensure_tab(session, base, tab)
        prefix = "'" + tab.replace("'", "''") + "'!"

    rows = [row]
    key = (sheet_id, tab)
    if key not in _has_header:
        first = session.get(f"{base}/values/{quote(prefix + 'A1:A1', safe='!:')}", timeout=10)
        first.raise_for_status()
        if not first.json().get("values"):
            rows = [header, row]
        _has_header.add(key)

    response = session.post(
        f"{base}/values/{quote(prefix + 'A1', safe='!:')}:append",
        # RAW stores answers exactly as typed: text like "=SUM(...)" stays text, never a formula
        params={"valueInputOption": "RAW", "insertDataOption": "INSERT_ROWS"},
        json={"values": rows},
        timeout=10,
    )
    response.raise_for_status()


# Tabs we know exist, so we only check once per instance
_has_tab = set()


def _ensure_tab(session, base, tab):
    if (base, tab) in _has_tab:
        return
    info = session.get(base, params={"fields": "sheets.properties.title"}, timeout=10)
    info.raise_for_status()
    titles = {s["properties"]["title"] for s in info.json().get("sheets", [])}
    if tab not in titles:
        added = session.post(
            f"{base}:batchUpdate", json={"requests": [{"addSheet": {"properties": {"title": tab}}}]}, timeout=10
        )
        added.raise_for_status()
    _has_tab.add((base, tab))


def read_rows(sheet_id, tab, session=None):
    """Every row of a tab, header included, as lists of strings."""
    session = session or _default_session()
    base = f"{API}/{quote(sheet_id, safe='')}"
    prefix = "'" + tab.replace("'", "''") + "'"
    response = session.get(f"{base}/values/{quote(prefix, safe='!:')}", timeout=20)
    if response.status_code == 400:  # no such tab yet
        return []
    response.raise_for_status()
    return response.json().get("values", [])
