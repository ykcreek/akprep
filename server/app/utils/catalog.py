"""
Stripe products for the admin portal: list, look up, create, make a checkout link, archive.

What a product delivers is set by its metadata, as stripe_products.py reads it after a sale:
  pdf = <file in the PDF bucket>   the buyer is emailed that PDF
  service = essay-review           the buyer is sent the essay submission link
Neither (e.g. 1:1 hours): Stripe takes the payment and nothing is sent automatically.

Checkout links are Stripe Payment Links. We note each product's link in its own metadata
(payment_link_id, payment_link_url) so the portal can show and copy it.

Needs STRIPE_SECRET_KEY with write access to Products, Prices and Payment Links (on top of
the read access the webhook uses).
"""
import re

import stripe
from flask import current_app

from app.utils.stripe_products import ESSAY_REVIEW, PDF_NAME

PRODUCT_ID = re.compile(r"^prod_[A-Za-z0-9]{6,40}$")
KINDS = {"pdf", ESSAY_REVIEW, "none"}
# Shown by Stripe after payment; delivery itself happens by email (stripe_webhook.py)
CONFIRMATION = (
    "Thank you! We've emailed your receipt. If your purchase includes a PDF or an essay review, "
    "the next email has it, usually within a few minutes. Questions? Reply to that email."
)


class NoPrice(Exception):
    """The product has no default price, so there is nothing to put in a checkout link."""


def _client(client=None):
    return client or stripe.StripeClient(current_app.config["STRIPE_SECRET_KEY"])


def kind_of(metadata):
    if metadata.get("pdf"):
        return "pdf"
    if metadata.get("service") == ESSAY_REVIEW:
        return ESSAY_REVIEW
    return "none"


def describe(product):
    """What the portal shows for a product."""
    price = product.default_price if not isinstance(product.default_price, str) else None
    metadata = dict(product.metadata or {})
    return {
        "id": product.id,
        "name": product.name,
        "description": product.description or "",
        "active": bool(product.active),
        "price": {"amount": price.unit_amount, "currency": price.currency, "id": price.id}
        if price and price.unit_amount is not None
        else None,
        "kind": kind_of(metadata),
        "pdf": metadata.get("pdf", ""),
        "link": metadata.get("payment_link_url", ""),
        "created": product.created,
    }


def list_products(client=None):
    """Every active product, newest first."""
    found, params = [], {"active": True, "limit": 100, "expand": ["data.default_price"]}
    while True:
        page = _client(client).products.list(params=params)
        found += [describe(p) for p in page.data]
        if not page.has_more:
            break
        params = {**params, "starting_after": page.data[-1].id}
    return sorted(found, key=lambda p: -p["created"])


def get(product_id, client=None):
    return describe(_client(client).products.retrieve(product_id, params={"expand": ["default_price"]}))


def create(name, description, amount_cents, kind, pdf_name="", client=None):
    """Create a product with a one-off USD price, and its checkout link."""
    metadata = {}
    if kind == "pdf":
        metadata["pdf"] = pdf_name
    elif kind == ESSAY_REVIEW:
        metadata["service"] = ESSAY_REVIEW
    params = {
        "name": name,
        "default_price_data": {"currency": "usd", "unit_amount": amount_cents},
        "metadata": metadata,
        "expand": ["default_price"],
    }
    if description:
        params["description"] = description
    product = _client(client).products.create(params=params)
    return make_link(product.id, client=client)


def make_link(product_id, client=None):
    """Give the product a checkout link (keeps an existing one). Returns the product as the portal shows it."""
    client = _client(client)
    product = client.products.retrieve(product_id, params={"expand": ["default_price"]})
    if (product.metadata or {}).get("payment_link_url"):
        return describe(product)
    price = product.default_price
    if not price:
        raise NoPrice(product_id)
    link = client.payment_links.create(
        params={
            "line_items": [{"price": price if isinstance(price, str) else price.id, "quantity": 1}],
            "after_completion": {"type": "hosted_confirmation", "hosted_confirmation": {"custom_message": CONFIRMATION}},
            "metadata": {"product": product.id},
        }
    )
    product = client.products.update(
        product.id,
        params={"metadata": {"payment_link_id": link.id, "payment_link_url": link.url}, "expand": ["default_price"]},
    )
    return describe(product)


def archive(product_id, client=None):
    """Stop selling: turn off its checkout link and archive the product (Stripe keeps its history)."""
    client = _client(client)
    product = client.products.retrieve(product_id)
    link_id = (product.metadata or {}).get("payment_link_id")
    if link_id:
        client.payment_links.update(link_id, params={"active": False})
    client.products.update(product_id, params={"active": False})


def valid_pdf_name(name):
    return isinstance(name, str) and bool(PDF_NAME.match(name)) and ".." not in name
