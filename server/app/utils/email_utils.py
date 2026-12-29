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


def _founders():
    to = [a.strip() for a in current_app.config.get("INTAKE_NOTIFY_TO", "").split(",") if a.strip()]
    return to or [current_app.config["MAIL_USERNAME"]]


def send_purchase_email(to, products, files, essay_review=None, essay_url=None):
    """
    Email a buyer what they paid for.
    products: names of the PDF products. files: (file name, bytes) pairs to attach.
    essay_review / essay_url: the Essay Review's name and the link to send their draft.
    """
    parts = ["Hi,", "", "Thanks for your purchase."]
    if products:
        names = ", ".join(_one_line(p) for p in products)
        parts += ["", f"Your copy of {names} is attached to this email."]
    if essay_url:
        parts += [
            "",
            f"For your {_one_line(essay_review or 'Essay Review')}, send us your draft here:",
            essay_url,
            "",
            "That link is tied to your purchase, so please don't share it.",
        ]
    parts += ["", "If anything is missing or won't open, just reply to this email and we'll sort it out.", "", "— Vita Prep"]

    msg = Message(subject="Your Vita Prep purchase", recipients=[_one_line(to)], body="\n".join(parts))
    for file_name, data in files:
        msg.attach(file_name, "application/pdf", data)
    mail.send(msg)


def send_checklist_email(to, file_name, data, footer="", headers=None):
    """Email someone the free checklist they asked for on the website."""
    body = (
        "Hi,\n\n"
        "Here's the transfer application timeline checklist you asked for. It's attached as a PDF.\n\n"
        "Questions about your transfer? Just reply to this email.\n\n"
        "— Vita Prep\n\n"
        "If you didn't ask for this, someone entered your address on vitaprep.org; "
        "ignore this email, or unsubscribe below.\n"
    )
    msg = Message(
        subject="Your transfer application checklist",
        recipients=[_one_line(to)],
        body=body + ("\n" + footer if footer else "\nTo stop any future emails, reply with \"unsubscribe\"."),
        extra_headers=headers or None,
    )
    msg.attach(file_name, "application/pdf", data)
    mail.send(msg)


def send_list_email(connection, to, subject, text, footer, headers):
    """One newsletter email, sent over an already-open SMTP connection."""
    msg = Message(
        subject=_one_line(subject),
        recipients=[_one_line(to)],
        body=f"{text.rstrip()}\n\n{footer}\n",
        extra_headers=headers,
    )
    connection.send(msg)


def send_essay_to_founders(essay, buyer_email):
    """Email the founders a paid Essay Review submission, with the draft attached as a text file."""
    name = _one_line(essay["school"])
    msg = Message(
        subject=f"New essay review: {name} (due {essay['deadline']})",
        recipients=_founders(),
        reply_to=_one_line(essay["email"]),
        body=(
            "A new Essay Review was submitted on the website.\n\n"
            f"Contact email: {essay['email']}\n"
            f"Email used at checkout: {buyer_email or 'unknown'}\n"
            f"Target school: {essay['school']}\n"
            f"Deadline: {essay['deadline']}\n"
            f"Stripe checkout: {essay['checkoutId']}\n\n"
            f"Prompt:\n{essay['prompt']}\n\n"
            "The draft is attached (essay.txt). Replying to this email goes to the student.\n"
            "— Vita Prep website"
        ),
    )
    msg.attach("essay.txt", "text/plain; charset=utf-8", essay["essay"].encode("utf-8"))
    mail.send(msg)


def send_essay_received(to, school, deadline):
    msg = Message(
        subject="We got your essay",
        recipients=[_one_line(to)],
        body=(
            "Hi,\n\n"
            f"Thanks! We've received your essay for {_one_line(school)} (deadline {deadline}). "
            "We'll send your feedback by email.\n\n"
            "If you need to add anything, just reply to this email.\n\n"
            "— Vita Prep"
        ),
    )
    mail.send(msg)
