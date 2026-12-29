"""
Reads what a Stripe checkout paid for.

Products are tagged in the Stripe dashboard (Product catalogue → the product → Metadata):
- `pdf` = the file's name in the PDF bucket, e.g. `why-nyu-essay.pdf`: the buyer is emailed it
- `service` = `essay-review`: the buyer is sent a link to submit their essay
Products with neither are ignored.

Uses STRIPE_SECRET_KEY. A restricted key is enough and safer than the full secret key:
Read access to Checkout Sessions, Prices and Products, nothing else.
"""
import re
from dataclasses import dataclass, field

import stripe
from flask import current_app

# Plain file names, optionally in folders. No "..", no leading slash, must end in .pdf
PDF_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9 ._()/-]{0,200}\.pdf$")
ESSAY_REVIEW = "essay-review"


class BadPdfName(Exception):
    pass


@dataclass(frozen=True)
class PdfItem:
    product: str  # the product's name, shown in the email
    file: str  # the file's name in the PDF bucket


@dataclass
class Contents:
    pdfs: list = field(default_factory=list)
    # How many essay reviews were bought (one essay each)
    essay_reviews: int = 0
    essay_review_name: str = ""

    @property
    def empty(self):
        return not self.pdfs and not self.essay_reviews


def _client(client):
    return client or stripe.StripeClient(current_app.config["STRIPE_SECRET_KEY"])


def contents(checkout_id, client=None):
    items = _client(client).checkout.sessions.line_items.list(
        checkout_id, params={"limit": 100, "expand": ["data.price.product"]}
    )

    found = Contents()
    for item in items.data:
        product = item.price.product if item.price else None
        if not product:
            continue
        metadata = product.metadata or {}

        if metadata.get("service") == ESSAY_REVIEW:
            found.essay_reviews += item.quantity or 1
            found.essay_review_name = product.name

        name = metadata.get("pdf")
        if name:
            if not PDF_NAME.match(name) or ".." in name:
                raise BadPdfName(product.id)
            if all(existing.file != name for existing in found.pdfs):
                found.pdfs.append(PdfItem(product=product.name, file=name))
    return found


def checkout(checkout_id, client=None):
    """The Checkout Session itself, straight from Stripe."""
    return _client(client).checkout.sessions.retrieve(checkout_id)
