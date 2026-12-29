"""
The look of every email customers get: a white card with the Vita Prep name on top,
the message, an optional button, the signature, and small print underneath.

Built from tables with inline styles, which is what Gmail, Outlook and Apple Mail all
display the same way. No images, so nothing is hidden behind "display images".
Every email also has a plain-text version, made by text_email().
"""
import html
import re

BRAND = "#8a47f5"
INK = "#1a1a1a"
MUTED = "#6e6e73"
LINE = "#e7e5ec"
SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, Georgia, serif"
SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif"

SITE = "https://vitaprep.org"
CONTACT = "vitaprep.service@gmail.com"

SIGNATURE_TEXT = f"""Best,
The Vita Prep Team

Vita Prep · College transfer coaching
vitaprep.org · {CONTACT}"""

_URL = re.compile(r"https?://[^\s<>\"]+")


def paragraphs(text):
    """Plain text as HTML paragraphs: blank lines split paragraphs, links become clickable."""
    out = []
    for block in re.split(r"\n\s*\n", text.strip()):
        escaped = html.escape(block)
        linked = _URL.sub(lambda m: f'<a href="{m.group(0)}" style="color:{BRAND}">{m.group(0)}</a>', escaped)
        out.append(
            f'<p style="margin:0 0 16px;font-family:{SERIF};font-size:16px;line-height:1.6;color:{INK}">'
            + linked.replace("\n", "<br>")
            + "</p>"
        )
    return "".join(out)


def _button(label, url):
    return (
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px">'
        f'<tr><td style="border-radius:6px;background:{BRAND}">'
        f'<a href="{html.escape(url)}" style="display:inline-block;padding:12px 24px;font-family:{SANS};'
        f'font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:6px">{html.escape(label)}</a>'
        "</td></tr></table>"
    )


def _signature():
    return (
        f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" '
        f'style="margin-top:8px;border-top:1px solid {LINE}">'
        '<tr><td style="padding-top:20px">'
        f'<p style="margin:0 0 4px;font-family:{SERIF};font-size:16px;color:{INK}">Best,</p>'
        f'<p style="margin:0 0 16px;font-family:{SERIF};font-size:16px;font-weight:bold;color:{INK}">The Vita Prep Team</p>'
        f'<p style="margin:0;font-family:{SANS};font-size:13px;line-height:1.6;color:{MUTED}">'
        f'<span style="color:{BRAND};font-weight:600">Vita Prep</span> · College transfer coaching<br>'
        f'<a href="{SITE}" style="color:{MUTED};text-decoration:none">vitaprep.org</a> · '
        f'<a href="mailto:{CONTACT}" style="color:{MUTED};text-decoration:none">{CONTACT}</a>'
        "</p></td></tr></table>"
    )


def html_email(body_text, button=None, small_print="", footer_html="", preheader="", closing=""):
    """
    body_text: the message as plain text (paragraphs separated by blank lines).
    button: optional (label, url) shown after the message.
    closing: optional plain text after the button.
    small_print: optional plain text in grey under the card (e.g. "didn't ask for this?").
    footer_html: optional HTML under that (the unsubscribe line).
    preheader: the preview line inboxes show next to the subject.
    """
    hidden = (
        f'<div style="display:none;max-height:0;overflow:hidden;opacity:0">{html.escape(preheader)}</div>'
        if preheader
        else ""
    )
    small = (
        f'<p style="margin:0 0 8px;font-family:{SANS};font-size:12px;line-height:1.5;color:{MUTED}">'
        f"{html.escape(small_print)}</p>"
        if small_print
        else ""
    )
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>Vita Prep</title></head>
<body style="margin:0;padding:0;background:#f5f4f8">{hidden}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f5f4f8">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px">
<tr><td style="padding:0 4px 16px;font-family:{SERIF};font-size:24px;font-weight:bold;color:{BRAND}">Vita Prep</td></tr>
<tr><td style="background:#ffffff;border:1px solid {LINE};border-top:4px solid {BRAND};border-radius:8px;padding:32px">
{paragraphs(body_text)}{_button(*button) if button else ""}{paragraphs(closing) if closing else ""}{_signature()}
</td></tr>
<tr><td style="padding:20px 4px 0">{small}{footer_html}</td></tr>
</table></td></tr></table></body></html>"""


def text_email(body_text, button=None, small_print="", footer="", closing=""):
    """The plain-text version of the same email."""
    parts = [body_text.strip()]
    if button:
        parts.append(f"{button[0]}: {button[1]}")
    if closing:
        parts.append(closing.strip())
    parts.append(SIGNATURE_TEXT)
    if small_print:
        parts.append(small_print)
    if footer:
        parts.append(footer)
    return "\n\n".join(parts) + "\n"
