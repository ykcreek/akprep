import os
from dotenv import load_dotenv
from flask_mail import Mail

from app.utils.origins import allowed_origins

load_dotenv()

mail = Mail()

def load_config(app):
    # Websites allowed to call the interest form (see app/utils/origins.py)
    app.config["ALLOWED_ORIGINS"] = allowed_origins()

    app.config["MAIL_SERVER"] = "smtp.gmail.com"
    app.config["MAIL_PORT"] = 587
    app.config["MAIL_USE_TLS"] = True
    app.config["MAIL_USERNAME"] = os.getenv("EMAIL_ADDRESS")
    app.config["MAIL_PASSWORD"] = os.getenv("EMAIL_PASSWORD")
    # Shows as "Vita Prep <address>" in inboxes
    app.config["MAIL_DEFAULT_SENDER"] = ("Vita Prep", os.getenv("EMAIL_ADDRESS")) if os.getenv("EMAIL_ADDRESS") else None
    # Who gets new interest forms (comma-separated). Defaults to EMAIL_ADDRESS.
    app.config["INTAKE_NOTIFY_TO"] = os.getenv("INTAKE_NOTIFY_TO", "")
    # Google Sheet that collects every interest form (the long id in its URL). Optional.
    app.config["INTAKE_SHEET_ID"] = os.getenv("INTAKE_SHEET_ID", "")

    # Selling PDFs through Stripe (see app/routes/stripe_webhook.py)
    # A restricted key with read access to Checkout Sessions, Prices and Products
    app.config["STRIPE_SECRET_KEY"] = os.getenv("STRIPE_SECRET_KEY", "")
    # The webhook endpoint's signing secret, "whsec_..."
    app.config["STRIPE_WEBHOOK_SECRET"] = os.getenv("STRIPE_WEBHOOK_SECRET", "")
    # The private Cloud Storage bucket holding the PDFs
    app.config["PDF_BUCKET"] = os.getenv("PDF_BUCKET", "")
    # Email signups: rows go to this tab of SIGNUP_SHEET_ID (defaults to INTAKE_SHEET_ID)
    app.config["SIGNUP_SHEET_ID"] = os.getenv("SIGNUP_SHEET_ID", "")
    app.config["SIGNUP_SHEET_TAB"] = os.getenv("SIGNUP_SHEET_TAB", "Email list")
    # The free checklist's file name in PDF_BUCKET. Unset: signups are saved but nothing is emailed.
    app.config["CHECKLIST_PDF"] = os.getenv("CHECKLIST_PDF", "")
    # The website, for links in emails (the Essay Review intake link)
    app.config["SITE_URL"] = os.getenv("SITE_URL", "https://vitaprep.org")
    # Signs unsubscribe links. A long random value, kept in Secret Manager.
    app.config["UNSUBSCRIBE_SECRET"] = os.getenv("UNSUBSCRIBE_SECRET", "")
    # Our postal address, required at the bottom of newsletters (US CAN-SPAM). A PO box is fine.
    app.config["MAILING_ADDRESS"] = os.getenv("MAILING_ADDRESS", "")
    # This server's own address, for the one-click unsubscribe header in emails
    app.config["API_URL"] = os.getenv("API_URL", "https://vitaprep-api-915926067920.us-central1.run.app")
    # Firestore's project, if it isn't the one the server runs in
    app.config["FIRESTORE_PROJECT_ID"] = os.getenv("FIRESTORE_PROJECT_ID", "")

    mail.init_app(app)
