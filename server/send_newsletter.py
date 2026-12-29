"""
Send an email to everyone on the website's email list.

Reads the list from the "Email list" tab of the Google Sheet, skips anyone who has
unsubscribed, and adds each person's unsubscribe link and our mailing address. Settings
and passwords come from the live Cloud Run service and Secret Manager, signed in as you,
so nothing secret is stored on this computer.

One-time setup (from server/, with the server's requirements installed):

    gcloud auth application-default login --scopes=openid,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/spreadsheets
    gcloud auth application-default set-quota-project vitaprep-api

Write the email as a plain-text file, e.g. newsletters/2027-01.txt (that folder isn't
committed). Then:

    python send_newsletter.py newsletters/2027-01.txt --subject "Transfer deadlines this month" --campaign 2027-01
        a dry run: shows who would get it and the email as they'd see it. Sends nothing.
    ... --test-to you@example.com      sends one copy to you, marked [TEST]
    ... --send                         sends for real

Gmail allows about 500 emails a day, so each run sends at most --limit (default 400).
Run the same command the next day to carry on: everyone already sent this campaign is
skipped, so nobody gets it twice.
"""
import argparse
import base64
import sys
import time
from pathlib import Path

from flask import Flask

from app.config import mail
from app.utils import firestore, google_api, sheets, unsubscribe
from app.utils.email_utils import send_list_email

PROJECT, REGION, SERVICE = "vitaprep-api", "us-central1", "vitaprep-api"
SENT = "newsletter_sends"
RECONNECT_EVERY = 50  # Gmail drops long SMTP sessions; start a fresh one now and then


def live_settings(session):
    """The Cloud Run service's settings, with secrets read from Secret Manager."""
    url = f"https://run.googleapis.com/v2/projects/{PROJECT}/locations/{REGION}/services/{SERVICE}"
    response = session.get(url, timeout=20)
    response.raise_for_status()
    settings = {}
    for item in response.json()["template"]["containers"][0].get("env", []):
        if "value" in item:
            settings[item["name"]] = item["value"]
        elif "valueSource" in item:
            ref = item["valueSource"]["secretKeyRef"]
            secret = ref["secret"].split("/")[-1]
            version = ref.get("version", "latest")
            got = session.get(
                f"https://secretmanager.googleapis.com/v1/projects/{PROJECT}/secrets/{secret}/versions/{version}:access",
                timeout=20,
            )
            got.raise_for_status()
            settings[item["name"]] = base64.b64decode(got.json()["payload"]["data"]).decode()
    return settings


def make_app(settings):
    app = Flask(__name__)
    sender = settings["EMAIL_ADDRESS"]
    app.config.update(
        MAIL_SERVER="smtp.gmail.com",
        MAIL_PORT=587,
        MAIL_USE_TLS=True,
        MAIL_USERNAME=sender,
        MAIL_PASSWORD=settings["EMAIL_PASSWORD"],
        MAIL_DEFAULT_SENDER=("Vita Prep", sender),
        FIRESTORE_PROJECT_ID=PROJECT,
        UNSUBSCRIBE_SECRET=settings.get("UNSUBSCRIBE_SECRET", ""),
        MAILING_ADDRESS=settings.get("MAILING_ADDRESS", ""),
        SITE_URL=settings.get("SITE_URL", "https://vitaprep.org"),
        API_URL=settings.get("API_URL", "https://vitaprep-api-915926067920.us-central1.run.app"),
    )
    mail.init_app(app)
    return app


def recipients(settings, list_name):
    sheet_id = settings.get("SIGNUP_SHEET_ID") or settings["INTAKE_SHEET_ID"]
    rows = sheets.read_rows(sheet_id, settings.get("SIGNUP_SHEET_TAB", "Email list"))
    if not rows:
        return []
    header = rows[0]
    email_col, list_col = header.index("Email"), header.index("List")
    seen, found = set(), []
    for row in rows[1:]:
        if len(row) <= max(email_col, list_col):
            continue
        address, row_list = row[email_col].strip(), row[list_col].strip()
        if list_name != "all" and row_list != list_name:
            continue
        if address and address.lower() not in seen:
            seen.add(address.lower())
            found.append(address)
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("body", type=Path, help="plain-text file with the email's text")
    parser.add_argument("--subject", required=True)
    parser.add_argument("--campaign", required=True, help="a name for this email, e.g. 2027-01. Same name = same send")
    parser.add_argument("--list", default="checklist", help="which signups: checklist (default), a product id, or all")
    parser.add_argument("--limit", type=int, default=400, help="most emails to send this run (Gmail: ~500/day)")
    parser.add_argument("--test-to", help="send one copy to this address only")
    parser.add_argument("--send", action="store_true", help="send for real")
    args = parser.parse_args()

    text = args.body.read_text(encoding="utf-8")
    session = google_api.session()
    settings = live_settings(session)
    app = make_app(settings)

    with app.app_context():
        if not app.config["UNSUBSCRIBE_SECRET"]:
            sys.exit("UNSUBSCRIBE_SECRET isn't set on the server, so there would be no unsubscribe links. Not sending.")
        if not app.config["MAILING_ADDRESS"]:
            print("Reminder: MAILING_ADDRESS isn't set, so the footer has no postal address. US law (CAN-SPAM)\n"
                  "requires one in marketing email; add it on the server before sending widely.\n")

        if args.test_to:
            with mail.connect() as conn:
                send_list_email(conn, args.test_to, f"[TEST] {args.subject}", text,
                                unsubscribe.footer(args.test_to), unsubscribe.headers(args.test_to),
                                unsubscribe.footer_html(args.test_to))
            print(f"Sent a test copy to {args.test_to}.")
            return

        everyone = recipients(settings, args.list)
        todo, unsubscribed, already = [], 0, 0
        for address in everyone:
            if unsubscribe.is_unsubscribed(address):
                unsubscribed += 1
            elif firestore.get(SENT, f"{args.campaign}-{unsubscribe.address_hash(address)}"):
                already += 1
            else:
                todo.append(address)

        print(f"List '{args.list}': {len(everyone)} addresses, {unsubscribed} unsubscribed, "
              f"{already} already sent '{args.campaign}', {len(todo)} to go.")
        batch = todo[: args.limit]

        if not args.send:
            if batch:
                print(f"\nDry run. This run would send {len(batch)}. The first would look like this:\n")
                print(f"To: {batch[0]}\nSubject: {args.subject}\n")
                print(f"{text.rstrip()}\n\n{unsubscribe.footer(batch[0])}")
            print("\nNothing was sent. Add --test-to you@example.com to try it, or --send to send.")
            return

        sent = 0
        conn = None
        try:
            for address in batch:
                key = f"{args.campaign}-{unsubscribe.address_hash(address)}"
                if not firestore.create(SENT, key, {"at": int(time.time())}):
                    continue  # another run got there first
                try:
                    if conn is None or sent % RECONNECT_EVERY == 0:
                        if conn is not None:
                            conn.__exit__(None, None, None)
                        conn = mail.connect().__enter__()
                    send_list_email(conn, address, args.subject, text,
                                    unsubscribe.footer(address), unsubscribe.headers(address),
                                    unsubscribe.footer_html(address))
                except Exception:
                    firestore.delete(SENT, key)  # not sent, so the next run retries it
                    raise
                sent += 1
                print(f"\rSent {sent}/{len(batch)}", end="", flush=True)
                time.sleep(1)  # gentle on Gmail
        finally:
            if conn is not None:
                conn.__exit__(None, None, None)
            print()

        left = len(todo) - sent
        print(f"Done: sent {sent}." + (f" {left} still to go; run the same command again tomorrow." if left else ""))


if __name__ == "__main__":
    main()
