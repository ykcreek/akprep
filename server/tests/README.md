# Server tests

From `server/`, using Python 3.10 or newer (tested on 3.12 and 3.15).

```sh
pip install -r requirements.txt -r requirements-dev.txt
python -m pytest tests
```

The interest-form tests send no real email: while `TESTING` is on, Flask-Mail records the messages instead of sending them.

## What the server does

It has one job: receive the v3 interest form at `POST /interest-form/submit-form`, email it to the founders as a CSV and add it to a Google Sheet. `GET /` answers with a short message, which is handy for checking the service is up. Accounts, sign-up, payments and the old contact form were removed; they're in git history if they're ever needed.

## Settings

| Variable | Purpose |
|---|---|
| `EMAIL_ADDRESS`, `EMAIL_PASSWORD` | Required. The Gmail account that sends the email, and an app password for it |
| `INTAKE_NOTIFY_TO` | Optional. Who receives new forms, comma-separated. Defaults to `EMAIL_ADDRESS` |
| `INTAKE_SHEET_ID` | Optional. The Google Sheet that collects every form: the long id in its URL, `docs.google.com/spreadsheets/d/<id>/edit` |

Each submission is emailed and also added to the sheet. If one of them fails, the other still keeps the submission. The visitor sees an error only if both fail.

### Setting up the Google Sheet (one time)

1. Create the sheet in the founders' Google account and copy its id from the URL. Rows go into the first tab. A header row is added automatically if the tab is empty.
2. Find the server's Google account: Cloud Run → the service → **Security** → Service account. Share the sheet with that address as an **Editor**, and with nobody else who doesn't need it, because it holds students' details.
3. Turn on the Google Sheets API for the project: Google Cloud Console → APIs & Services → Library → Google Sheets API → Enable.
4. Set `INTAKE_SHEET_ID` on the Cloud Run service.

The server signs in as its own service account, so there is no key file to manage. Locally, the sheet step only works if you have Google credentials. Without them it logs an error and the email still goes through.
