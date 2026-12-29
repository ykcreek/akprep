"""
Finds the PDFs a Stripe checkout paid for.

Each product that comes with a PDF has `pdf` in its metadata (Stripe dashboard →
Product catalogue → the product → Metadata), set to the file's name in the PDF bucket,
e.g. `pdf` = `why-nyu-essay.pdf`. Products without it are ignored.

Uses STRIPE_SECRET_KEY. A restricted key is enough and safer than the full secret key:
Read access to Checkout Sessions, Prices and Products, nothing else.
"""
import re
from dataclasses import dataclass

import stripe
from flask import current_app

# Plain file names, optionally in folders. No "..", no leading slash, must end in .pdf
PDF_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9 ._()/-]{0,200}\.pdf$")


class BadPdfName(Exception):
    pass


@dataclass(frozen=True)
class PdfItem:
    product: str  # the product's name, shown in the email
    file: str  # the file's name in the PDF bucket


def pdf_items(checkout_id, client=None):
    client = client or stripe.StripeClient(current_app.config["STRIPE_SECRET_KEY"])
    items = client.checkout.sessions.line_items.list(
        checkout_id, params={"limit": 100, "expand": ["data.price.product"]}
    )

    found = []
    for item in items.data:
        product = item.price.product if item.price else None
        name = (product.metadata or {}).get("pdf") if product else None
        if not name:
            continue
        if not PDF_NAME.match(name) or ".." in name:
            raise BadPdfName(product.id)
        if all(existing.file != name for existing in found):
            found.append(PdfItem(product=product.name, file=name))
    return found
