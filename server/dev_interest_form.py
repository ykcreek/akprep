"""
Run only the interest-form endpoint locally, for testing the v3 form end to end.

The full app (run.py) connects to Firestore on startup and needs Google credentials;
this doesn't. By default emails are printed here instead of sent.

    python dev_interest_form.py          # print emails to this terminal
    python dev_interest_form.py --send   # really send, using EMAIL_ADDRESS / EMAIL_PASSWORD from server/.env

Then point v3 at it with v3/.env.local:  VITE_API_URL=http://localhost:5055
"""
import os
import sys

from dotenv import load_dotenv

load_dotenv()
os.environ.setdefault("API_KEY", "local-dev")  # other routes read this when the package loads

from flask import Flask  # noqa: E402
from flask_cors import CORS  # noqa: E402
from flask_mail import email_dispatched  # noqa: E402

from app.config import mail  # noqa: E402
from app.routes.interest_form import interest_form  # noqa: E402

send = "--send" in sys.argv
sender = os.getenv("EMAIL_ADDRESS", "local-dev@example.com")
if send and not os.getenv("EMAIL_PASSWORD"):
    sys.exit("--send needs EMAIL_ADDRESS and EMAIL_PASSWORD (a Gmail app password) in server/.env")

app = Flask(__name__)
app.config.update(
    MAIL_SERVER="smtp.gmail.com",
    MAIL_PORT=587,
    MAIL_USE_TLS=True,
    MAIL_USERNAME=sender,
    MAIL_PASSWORD=os.getenv("EMAIL_PASSWORD"),
    MAIL_DEFAULT_SENDER=sender,
    INTAKE_NOTIFY_TO=os.getenv("INTAKE_NOTIFY_TO", ""),
    # Only set this locally if you have Google credentials (see tests/README.md)
    INTAKE_SHEET_ID=os.getenv("INTAKE_SHEET_ID", ""),
    # Record emails instead of sending them unless --send
    MAIL_SUPPRESS_SEND=not send,
)
mail.init_app(app)
CORS(app, origins=["http://localhost:5173", "http://localhost:5174"])
app.register_blueprint(interest_form)


def print_email(app, message, **kwargs):
    attachment = message.attachments[0]
    print("\n" + "=" * 70)
    print(f"{'SENT' if send else 'NOT SENT (preview)'} to {', '.join(message.recipients)}")
    print(f"Reply-To: {message.reply_to}\nSubject:  {message.subject}\n")
    print(message.body)
    print(f"\n--- {attachment.filename} ---")
    print(attachment.data.decode("utf-8-sig"))
    print("=" * 70, flush=True)


email_dispatched.connect(print_email)

if __name__ == "__main__":
    print(f"Interest form endpoint on http://localhost:5055 — emails {'WILL be sent' if send else 'are printed, not sent'}")
    sheet = app.config["INTAKE_SHEET_ID"]
    print(f"Google Sheet: {'rows WILL be added to ' + sheet if sheet else 'off (INTAKE_SHEET_ID not set)'}")
    app.run(port=5055, debug=True)
