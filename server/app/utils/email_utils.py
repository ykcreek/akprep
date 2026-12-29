from flask import current_app
from flask_mail import Message
from app.config import mail
from app.utils.email_template import html_email, text_email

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


def _send(to, subject, body, button=None, small_print="", footer="", footer_html="", headers=None,
          preheader="", attachments=(), connection=None, closing=""):
    """Send a customer email in the house style, as HTML with a matching plain-text version."""
    msg = Message(
        subject=_one_line(subject),
        recipients=[_one_line(to)],
        body=text_email(body, button, small_print, footer, closing),
        html=html_email(body, button, small_print, footer_html, preheader, closing),
        extra_headers=headers or None,
    )
    for file_name, content_type, data in attachments:
        msg.attach(file_name, content_type, data)
    (connection or mail).send(msg)


def send_purchase_email(to, products, files, essay_review=None, essay_url=None):
    """
    Email a buyer what they paid for.
    products: names of the PDF products. files: (file name, bytes) pairs to attach.
    essay_review / essay_url: the Essay Review's name and the link to send their draft.
    """
    lines = ["Hi there,", "Thank you for your purchase from Vita Prep."]
    if products:
        names = ", ".join(_one_line(p) for p in products)
        noun = "is attached" if len(files) == 1 else "are attached"
        lines.append(f"Your copy of {names} {noun} to this email as a PDF. We recommend saving it somewhere easy to find.")
    button = None
    if essay_url:
        review = _one_line(essay_review or "Essay Review")
        lines.append(
            f"For your {review}, the next step is to send us your draft. Use the button below to share your essay, "
            "the prompt and your deadline. This link is unique to your purchase, so please keep it to yourself."
        )
        button = ("Submit your essay", essay_url)
    _send(
        to,
        "Your Vita Prep order",
        "\n\n".join(lines),
        button=button,
        closing="If anything is missing or a file won't open, simply reply to this email and we'll sort it out right away.",
        preheader="Thank you for your purchase. Here's everything you need.",
        attachments=[(name, "application/pdf", data) for name, data in files],
    )


def send_checklist_email(to, file_name, data, footer="", headers=None, footer_html=""):
    """Email someone the free checklist they asked for on the website."""
    body = "\n\n".join([
        "Hi there,",
        "Thanks for your interest in Vita Prep. Your Transfer Application Timeline Checklist is attached to this email.",
        "It lays out the transfer process month by month, along with the documents you'll need along the way. "
        "Keep it handy, and check each date against your target schools' own deadlines.",
        "Have a question about your transfer? Just reply to this email. We read every message.",
    ])
    _send(
        to,
        "Your Transfer Application Checklist",
        body,
        small_print="If you didn't request this, someone may have entered your address on vitaprep.org by mistake. "
        "You can safely ignore this email.",
        footer=footer or 'To stop future emails, reply with "unsubscribe".',
        footer_html=footer_html,
        headers=headers,
        preheader="Your month-by-month guide to the transfer application.",
        attachments=[(file_name, "application/pdf", data)],
    )


def send_list_email(connection, to, subject, text, footer, headers, footer_html):
    """One newsletter email, sent over an already-open SMTP connection."""
    _send(to, subject, text, footer=footer, footer_html=footer_html, headers=headers, connection=connection)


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
    body = "\n\n".join([
        "Hi there,",
        f"Thank you. We've received your essay for {_one_line(school)} (deadline {deadline}).",
        "A member of our team will review your draft and send your annotated feedback by email. "
        "If you'd like to add context or share an updated draft in the meantime, just reply to this email.",
    ])
    _send(to, "We've received your essay", body, preheader="Your Essay Review is in our hands.")
