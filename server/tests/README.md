# Server tests

From `server/`, using Python 3.10 or newer (tested on 3.12 and 3.15).

```sh
pip install -r requirements.txt -r requirements-dev.txt
python -m pytest tests
```

The interest-form tests send no real email: while `TESTING` is on, Flask-Mail records the messages instead of sending them.

## What the server does

It does two things:

- `POST /interest-form/submit-form` receives the v3 interest form, emails it to the founders as a CSV and adds it to a Google Sheet. Only browsers on the sites in `ALLOWED_ORIGINS` may call it.
- `POST /stripe/webhook` is called by Stripe when someone pays. It emails the buyer the PDF they bought, or for an Essay Review, the link to send their essay. Only Stripe can call it: every request must carry Stripe's signature.
- `POST /signup/email` adds an email signup (the free checklist or a product waitlist) to the "Email list" tab of the sheet, and emails the checklist PDF. Any one address gets at most one checklist email a day.
- `POST /signup/unsubscribe` takes someone off the email list. Called by the website's `/unsubscribe` page and by mail apps' own Unsubscribe button. Links are signed, so nobody can unsubscribe someone else.
- `POST /essay-review/submit` takes a paid Essay Review's draft. It asks Stripe whether the checkout in the link was paid and included an Essay Review, allows one essay per review bought, emails the founders the draft and the student a confirmation.

`GET /` answers with a short message, which is handy for checking the service is up. Accounts, sign-up, payments and the old contact form were removed; they're in git history if they're ever needed.

## Settings

| Variable | Purpose |
|---|---|
| `EMAIL_ADDRESS`, `EMAIL_PASSWORD` | Required. The Gmail account that sends the email, and an app password for it |
| `INTAKE_NOTIFY_TO` | Optional. Who receives new forms, comma-separated. Defaults to `EMAIL_ADDRESS` |
| `ALLOWED_ORIGINS` | Optional. Sites allowed to call the interest form, comma-separated. Defaults to `https://vitaprep.org,https://vitaprep-staging.web.app`. Add `https://www.vitaprep.org` if the site is also served there |
| `CHECKLIST_PDF` | Optional. The free checklist's file name in `PDF_BUCKET`. Unset: signups are saved but nothing is emailed |
| `SIGNUP_SHEET_ID`, `SIGNUP_SHEET_TAB` | Optional. Where signups go; defaults to the interest-form sheet, tab "Email list" (created automatically) |
| `SITE_URL` | Optional. The website, for the Essay Review link in emails. Defaults to `https://vitaprep.org` |
| `INTAKE_SHEET_ID` | Optional. The Google Sheet that collects every form: the long id in its URL, `docs.google.com/spreadsheets/d/<id>/edit` |

Each submission is emailed and also added to the sheet. If one of them fails, the other still keeps the submission. The visitor sees an error only if both fail.

### Setting up the Google Sheet (one time)

1. Create the sheet in the founders' Google account and copy its id from the URL. Rows go into the first tab. A header row is added automatically if the tab is empty.
2. Find the server's Google account: Cloud Run → the service → **Security** → Service account. Share the sheet with that address as an **Editor**, and with nobody else who doesn't need it, because it holds students' details.
3. Turn on the Google Sheets API for the project: Google Cloud Console → APIs & Services → Library → Google Sheets API → Enable.
4. Set `INTAKE_SHEET_ID` on the Cloud Run service.

The server signs in as its own service account, so there is no key file to manage. Locally, the sheet step only works if you have Google credentials. Without them it logs an error and the email still goes through.

## Selling PDFs with Stripe

When a checkout is paid, Stripe tells the server, and the server emails the buyer the PDF as an attachment. The browser's success page plays no part: anyone can open that page without paying, so it can't be trusted to release a file.

| Variable | Purpose |
|---|---|
| `STRIPE_WEBHOOK_SECRET` | The webhook's signing secret, `whsec_...`. Without it the webhook refuses everything |
| `STRIPE_SECRET_KEY` | A **restricted** key (`rk_live_...`) with *Read* on Checkout Sessions, Prices and Products, and nothing else |
| `PDF_BUCKET` | The private Cloud Storage bucket holding the PDFs |
| `FIRESTORE_PROJECT_ID` | Optional. Firestore's project, if the server runs in a different one |

### Setting it up (one time)

1. **Bucket.** Cloud Storage → Create bucket, with *Public access prevention* on. Upload the PDFs. On the bucket's Permissions tab, give the server's service account **Storage Object Viewer**, and nobody else beyond the founders.
2. **Firestore.** In the Firestore project, give the server's service account **Cloud Datastore User**. The server keeps one small record per checkout in the `purchases` collection so a PDF is never sent twice. No buyer details are stored.
3. **Products.** In Stripe, open each product that comes with a PDF and add metadata `pdf` = the file's name in the bucket, for example `why-nyu-essay.pdf`. For the Essay Review, add `service` = `essay-review` instead. Products with neither are ignored, so other purchases are unaffected.
4. **Restricted key.** Stripe → Developers → API keys → Create restricted key, with the read permissions above. Put it in `STRIPE_SECRET_KEY`.
5. **Webhook.** Stripe → Developers → Webhooks → Add endpoint: `https://<the new service>/stripe/webhook`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
6. **Payment Link.** Under *After payment*, redirect to `https://vitaprep.org/thank-you/<product id>?session_id={CHECKOUT_SESSION_ID}` (Stripe fills in the id). The Essay Review form needs that id to prove the purchase.
7. **Test** in Stripe's test mode first (test keys, a test webhook, card `4242 4242 4242 4242`), then repeat with live keys.

If a delivery fails (file missing, email down), the server answers Stripe with an error and Stripe retries for up to 3 days. Failed attempts show under Developers → Webhooks, where an event can be resent after fixing the cause. The logs name the checkout id, never the buyer.

## Sending a newsletter

`send_newsletter.py` emails everyone on the list (the "Email list" tab), skipping anyone who unsubscribed. Each email gets the person's own unsubscribe link, Gmail's one-click Unsubscribe button, and our mailing address, which US law (CAN-SPAM) requires in marketing email.

It needs `UNSUBSCRIBE_SECRET` (signs the links) and refuses to send without it. `MAILING_ADDRESS` (a postal address or PO box) should be set too: US law requires one in marketing email. Without it the script still sends, and prints a reminder.

One-time setup, from `server/` with the requirements installed:

```sh
gcloud auth application-default login --scopes=openid,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/spreadsheets
gcloud auth application-default set-quota-project vitaprep-api
```

Write the email as plain text in `newsletters/` (that folder isn't committed), then:

```sh
python send_newsletter.py newsletters/2027-01.txt --subject "Transfer deadlines this month" --campaign 2027-01             # dry run
python send_newsletter.py newsletters/2027-01.txt --subject "Transfer deadlines this month" --campaign 2027-01 --test-to you@example.com
python send_newsletter.py newsletters/2027-01.txt --subject "Transfer deadlines this month" --campaign 2027-01 --send
```

- `--list` picks who gets it: `checklist` (default), a product's waitlist such as `playbook`, or `all`.
- Gmail sends about 500 emails a day, so a run sends at most `--limit` (400). Run the same command the next day to continue; everyone already sent that `--campaign` is skipped.
- Settings and the Gmail password are read from the live Cloud Run service and Secret Manager as you, so nothing secret is saved on your computer.
