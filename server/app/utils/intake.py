"""
Interest form: field rules and the CSV the founders receive.

The rules mirror v3/src/pages/InterestForm/intake.ts — keep the two in step.
Only the fields listed here are accepted; anything else in the request is ignored.
"""
import csv
import io
import re
from datetime import datetime, timezone

EMAIL = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
TERM = re.compile(r"^(fall|spring)-\d{4}$")

# name -> (CSV column label, max length)
TEXT_FIELDS = {
    "firstName": ("First name", 80),
    "lastName": ("Last name", 80),
    "email": ("Email", 254),
    "phone": ("Phone", 40),
    "guardianName": ("Parent/guardian name", 160),
    "guardianEmail": ("Parent/guardian email", 254),
    "college": ("Current college", 200),
    "term": ("Transfer term", 20),
    "gpa": ("GPA", 10),
    "sat": ("SAT", 10),
    "act": ("ACT", 10),
    "schools": ("Schools considering", 2000),
    "extracurriculars": ("Activities", 4000),
    "notes": ("Notes", 4000),
}
CHOICE_FIELDS = {
    "adult": ("18 or older", {"yes", "no"}),
    "spokenBefore": ("Spoken with us before", {"yes", "no"}),
    "consultant": ("Founder preference", {"none", "krissh", "arnav"}),
    "plan": ("Interested in", {"", "package", "hourly", "unsure"}),
}
BOOL_FIELDS = {
    "agreeTerms": "Agreed to Terms & Privacy",
    "guardianConsent": "Parent/guardian consent",
    "smsOptIn": "Texting opt-in",
}

COLUMNS = (
    [("submittedAt", "Submitted (UTC)")]
    + [(k, label) for k, (label, _) in TEXT_FIELDS.items()]
    + [(k, label) for k, (label, _) in CHOICE_FIELDS.items()]
    + list(BOOL_FIELDS.items())
)


def _in_range(value, low, high):
    try:
        n = float(value)
    except ValueError:
        return False
    return low <= n <= high


def validate_intake(data):
    """Return (clean, errors). `clean` holds only known fields, trimmed and typed."""
    clean, errors = {}, {}

    for key, (_, max_len) in TEXT_FIELDS.items():
        value = data.get(key, "")
        value = value.strip() if isinstance(value, str) else ""
        if len(value) > max_len:
            errors[key] = f"Please keep this under {max_len} characters."
        clean[key] = value[:max_len]

    for key, (_, allowed) in CHOICE_FIELDS.items():
        value = data.get(key, "")
        clean[key] = value if isinstance(value, str) and value in allowed else None

    for key in BOOL_FIELDS:
        clean[key] = data.get(key) is True

    v = clean
    if not v["firstName"]:
        errors["firstName"] = "Enter your first name."
    if not v["lastName"]:
        errors["lastName"] = "Enter your last name."
    if not EMAIL.match(v["email"]):
        errors["email"] = "Enter a valid email address, like name@example.com."
    if v["phone"] and len(re.sub(r"\D", "", v["phone"])) < 10:
        errors["phone"] = "Enter a phone number with area code."
    if v["smsOptIn"] and not v["phone"]:
        errors["phone"] = "Enter a phone number so we can text you, or untick the texting box."

    if v["adult"] is None:
        errors["adult"] = "Tell us whether you are 18 or older."
    if v["adult"] == "no":
        if not v["guardianName"]:
            errors["guardianName"] = "Enter your parent or guardian’s name."
        if not EMAIL.match(v["guardianEmail"]):
            errors["guardianEmail"] = "Enter your parent or guardian’s email address."
        if not v["guardianConsent"]:
            errors["guardianConsent"] = "A parent or guardian needs to agree before you submit."
    else:
        # Guardian details only apply to under-18s
        v["guardianName"] = v["guardianEmail"] = ""
        v["guardianConsent"] = False

    if not v["college"]:
        errors["college"] = "Enter the college or university you attend now."
    if not (v["term"] == "unsure" or TERM.match(v["term"])):
        errors["term"] = "Choose when you plan to transfer."
    if v["gpa"] and not _in_range(v["gpa"], 0, 5):
        errors["gpa"] = "Enter a GPA between 0 and 5, like 3.7."
    if v["sat"] and not _in_range(v["sat"], 400, 1600):
        errors["sat"] = "SAT scores are between 400 and 1600."
    if v["act"] and not _in_range(v["act"], 1, 36):
        errors["act"] = "ACT scores are between 1 and 36."
    if not v["schools"]:
        errors["schools"] = "List the schools you are considering, or write “not sure yet”."

    if v["spokenBefore"] is None:
        errors["spokenBefore"] = "Tell us whether you have spoken with us before."
    if v["consultant"] is None:
        v["consultant"] = "none"
    if v["plan"] is None:
        v["plan"] = ""
    if not v["agreeTerms"]:
        errors["agreeTerms"] = "You need to agree to the Terms and Privacy Policy to submit."

    v["submittedAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M")
    return clean, errors


CHOICE_LABELS = {
    "adult": {"yes": "Yes", "no": "No — under 18"},
    "spokenBefore": {"yes": "Yes", "no": "No"},
    "consultant": {"none": "No preference", "krissh": "Krissh", "arnav": "Arnav"},
    "plan": {"package": "Vita Prep Package", "hourly": "Hourly sessions", "unsure": "Not sure yet"},
}


def _display(key, value):
    """Readable text for a stored value: "fall-2027" -> "Fall 2027", "arnav" -> "Arnav"."""
    if key == "term" and isinstance(value, str):
        return "Not sure yet" if value == "unsure" else value.replace("-", " ").title()
    return CHOICE_LABELS.get(key, {}).get(value, value)


def _cell(value):
    """Text for one CSV cell. Values starting with = + - @ are prefixed with ' so
    spreadsheets show them as text instead of running them as formulas."""
    if isinstance(value, bool):
        return "Yes" if value else "No"
    text = "" if value is None else str(value)
    if text[:1] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def intake_header():
    """Column titles, in order — the first row of the CSV and the Google Sheet."""
    return [label for _, label in COLUMNS]


def intake_row(clean):
    """This submission's values as readable text, in column order. No formula
    guard: the Sheet stores them as plain text (see sheets.py)."""
    row = []
    for key, _ in COLUMNS:
        value = _display(key, clean.get(key))
        row.append(("Yes" if value else "No") if isinstance(value, bool) else ("" if value is None else str(value)))
    return row


def intake_csv(clean):
    """A two-row CSV (header + this submission), ready to open in Sheets or Excel."""
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(intake_header())
    writer.writerow([_cell(value) for value in intake_row(clean)])
    # BOM so Excel opens accented names correctly
    return ("﻿" + buffer.getvalue()).encode("utf-8")


def intake_summary(clean):
    """Plain-text summary for the email body, one line per answered field."""
    lines = []
    for key, label in COLUMNS:
        value = clean.get(key)
        if value in ("", None) or (key in BOOL_FIELDS and key != "agreeTerms" and value is False):
            continue
        text = _cell(_display(key, value)).lstrip("'")
        lines.append(f"{label}:\n  {text}" if "\n" in text or len(text) > 60 else f"{label}: {text}")
    return "\n".join(lines)
