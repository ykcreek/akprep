from flask import current_app
from flask_mail import Message
from app.config import mail

def _one_line(text):
    """Email headers must not contain line breaks."""
    return " ".join(str(text).split())


def send_intake_email(clean, summary, csv_bytes, csv_name):
    """
    Email a new interest form to the founders, with the answers as a CSV attachment.
    Goes to INTAKE_NOTIFY_TO (comma-separated) or, if unset, the site's own inbox.
    Replying goes straight to the student.
    """
    configured = current_app.config.get("INTAKE_NOTIFY_TO") or ""
    recipients = [a.strip() for a in configured.split(",") if a.strip()] or [current_app.config["MAIL_USERNAME"]]

    name = _one_line(f"{clean['firstName']} {clean['lastName']}")
    under_18 = " (under 18)" if clean.get("adult") == "no" else ""

    msg = Message(
        subject=f"New interest form: {name}{under_18}",
        recipients=recipients,
        reply_to=_one_line(clean["email"]),
        body=(
            f"{name} filled out the interest form.\n"
            f"Reply to this email to answer them directly.\n\n"
            f"{summary}\n\n"
            f"The attached CSV has the same answers, ready to open in Sheets or Excel.\n"
            f"— Vita Prep website"
        ),
    )
    msg.attach(csv_name, "text/csv", csv_bytes)
    mail.send(msg)


def send_purchase_email(to, products, files):
    """
    Email a buyer the PDFs they paid for.
    products: product names, for the message. files: (file name, bytes) pairs to attach.
    """
    names = ", ".join(_one_line(p) for p in products)
    msg = Message(
        subject="Your Vita Prep purchase",
        recipients=[_one_line(to)],
        body=(
            "Hi,\n\n"
            f"Thanks for your purchase. Your copy of {names} is attached to this email.\n\n"
            "If something is missing or won't open, just reply to this email and we'll sort it out.\n\n"
            "— Vita Prep"
        ),
    )
    for file_name, data in files:
        msg.attach(file_name, "application/pdf", data)
    mail.send(msg)
