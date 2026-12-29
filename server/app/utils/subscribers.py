"""
Email-list numbers for the admin portal: how many people are subscribed, per list.

Addresses live in the "Email list" tab of the Google Sheet (one row per signup); people who
unsubscribed are in Firestore's "unsubscribed" collection, by address id. Only counts leave
the server, never the addresses themselves.
"""
from datetime import datetime, timedelta, timezone

from flask import current_app

from app.utils import firestore, sheets, unsubscribe


def _rows():
    config = current_app.config
    sheet_id = config.get("SIGNUP_SHEET_ID") or config.get("INTAKE_SHEET_ID")
    if not sheet_id:
        return []
    return sheets.read_rows(sheet_id, config.get("SIGNUP_SHEET_TAB", "Email list"))


def counts(rows=None, unsubscribed_ids=None, now=None):
    """
    {total, lists: {name: n}, sources: {name: n}, new7, new30, unsubscribed}
    total counts each address once across all lists; unsubscribed addresses are left out.
    """
    rows = _rows() if rows is None else rows
    gone = set(firestore.list_ids(unsubscribe.COLLECTION) if unsubscribed_ids is None else unsubscribed_ids)
    now = now or datetime.now(timezone.utc)
    week, month = now - timedelta(days=7), now - timedelta(days=30)

    result = {"total": 0, "lists": {}, "sources": {}, "new7": 0, "new30": 0, "unsubscribed": 0}
    if not rows:
        return result
    header = rows[0]
    try:
        when_col, email_col, list_col = header.index("Signed up (UTC)"), header.index("Email"), header.index("List")
    except ValueError:
        return result
    source_col = header.index("Source") if "Source" in header else None

    first_seen, on_list, left = {}, set(), set()
    for row in rows[1:]:
        if len(row) <= max(email_col, list_col):
            continue
        address = row[email_col].strip().lower()
        list_name = row[list_col].strip()
        if not address or not list_name:
            continue
        if unsubscribe.address_id(address) in gone:
            left.add(address)
            continue
        if (address, list_name) in on_list:
            continue
        on_list.add((address, list_name))
        result["lists"][list_name] = result["lists"].get(list_name, 0) + 1
        if source_col is not None and len(row) > source_col and row[source_col].strip():
            src = row[source_col].strip()
            result["sources"][src] = result["sources"].get(src, 0) + 1
        try:
            when = datetime.strptime(row[when_col].strip(), "%Y-%m-%d %H:%M").replace(tzinfo=timezone.utc)
        except (ValueError, IndexError):
            when = None
        if address not in first_seen or (when and first_seen[address] and when < first_seen[address]):
            first_seen[address] = when

    result["total"] = len(first_seen)
    result["new7"] = sum(1 for w in first_seen.values() if w and w >= week)
    result["new30"] = sum(1 for w in first_seen.values() if w and w >= month)
    result["unsubscribed"] = len(left)
    return result
