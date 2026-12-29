"""
Stripe products and their checkout links, from the admin portal.

  GET  /admin/products               every active product
  GET  /admin/products/<id>          one product, by its Stripe id (prod_...)
  POST /admin/products               create one (multipart form, see below) with its checkout link
  POST /admin/products/<id>/link     give an existing product a checkout link
  POST /admin/products/<id>/archive  stop selling it (turns off its link, archives the product)

Creating takes: name, description (optional), price (US dollars, e.g. 19 or 19.99), kind
(pdf / essay-review / none) and, for a PDF, either a file to upload ("pdf") or the name of a
file already in the PDF bucket ("pdf_name"). See app/utils/catalog.py.
"""
import logging
import re
import secrets
from decimal import Decimal, InvalidOperation
from functools import wraps

import stripe
from flask import Blueprint, current_app, jsonify, request

from app.utils import catalog, storage
from app.utils.admin_auth import require_admin
from app.utils.origins import reject_other_sites

log = logging.getLogger(__name__)

admin_products = Blueprint("admin_products", __name__, url_prefix="/admin/products")
admin_products.before_request(reject_other_sites)

MAX_PDF_BYTES = 15_000_000
MAX_PRICE_CENTS = 1_000_000  # $10,000
PRICE = re.compile(r"^\d{1,5}(\.\d{1,2})?$")


def stripe_errors(view):
    """Turn Stripe's errors into messages an admin can act on."""

    @wraps(view)
    def wrapper(*args, **kwargs):
        if not current_app.config.get("STRIPE_SECRET_KEY"):
            return jsonify({"error": "Stripe isn't set up on the server (STRIPE_SECRET_KEY)."}), 503
        try:
            return view(*args, **kwargs)
        except stripe.PermissionError:
            log.error("Admin products: the Stripe key lacks a permission")
            return jsonify(
                {"error": "The server's Stripe key can't do this yet. In Stripe, give it write access to "
                 "Products, Prices and Payment Links."}
            ), 503
        except stripe.InvalidRequestError as e:
            if getattr(e, "http_status", None) == 404:
                return jsonify({"error": "Stripe has no product with that id."}), 404
            log.warning("Admin products: Stripe refused a request: %s", e.user_message or e)
            return jsonify({"error": e.user_message or "Stripe refused that request."}), 400
        except catalog.NoPrice:
            return jsonify({"error": "This product has no default price in Stripe, so there's nothing to check out."}), 400
        except stripe.StripeError:
            log.exception("Admin products: Stripe call failed")
            return jsonify({"error": "Couldn't reach Stripe. Please try again."}), 502

    return wrapper


def _valid_id(product_id):
    return bool(catalog.PRODUCT_ID.match(product_id))


@admin_products.route("", methods=["GET"])
@require_admin
@stripe_errors
def list_products():
    return jsonify({"products": catalog.list_products()})


@admin_products.route("/<product_id>", methods=["GET"])
@require_admin
@stripe_errors
def get_product(product_id):
    if not _valid_id(product_id):
        return jsonify({"error": "That isn't a Stripe product id (it starts with prod_)."}), 400
    return jsonify({"product": catalog.get(product_id)})


def _slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40] or "product"


@admin_products.route("", methods=["POST"])
@require_admin
@stripe_errors
def create_product():
    if request.content_length and request.content_length > MAX_PDF_BYTES + 50_000:
        return jsonify({"error": "That PDF is too large (15 MB at most)."}), 413
    form = request.form
    name = (form.get("name") or "").strip()
    description = (form.get("description") or "").strip()
    kind = form.get("kind") or "none"
    price = (form.get("price") or "").strip().lstrip("$")

    if not name or len(name) > 120:
        return jsonify({"error": "Enter a name (up to 120 characters).", "field": "name"}), 400
    if len(description) > 500:
        return jsonify({"error": "Keep the description under 500 characters.", "field": "description"}), 400
    if kind not in catalog.KINDS:
        return jsonify({"error": "Invalid request."}), 400
    try:
        cents = int(Decimal(price) * 100) if PRICE.match(price) else 0
    except InvalidOperation:
        cents = 0
    if not 50 <= cents <= MAX_PRICE_CENTS:
        return jsonify({"error": "Enter a price between $0.50 and $10,000.", "field": "price"}), 400

    pdf_name = ""
    if kind == "pdf":
        upload = request.files.get("pdf")
        if upload and upload.filename:
            data = upload.read(MAX_PDF_BYTES + 1)
            if len(data) > MAX_PDF_BYTES:
                return jsonify({"error": "That PDF is too large (15 MB at most).", "field": "pdf"}), 413
            if not data.startswith(b"%PDF-"):
                return jsonify({"error": "That file isn't a PDF.", "field": "pdf"}), 400
            pdf_name = f"products/{_slug(name)}-{secrets.token_hex(3)}.pdf"
            try:
                storage.upload(current_app.config["PDF_BUCKET"], pdf_name, data, "application/pdf")
            except Exception:
                log.exception("Admin products: uploading the PDF failed")
                return jsonify({"error": "Couldn't upload the PDF. Please try again."}), 502
        else:
            pdf_name = (form.get("pdf_name") or "").strip()
            if not catalog.valid_pdf_name(pdf_name):
                return jsonify({"error": "Upload the PDF, or give the name of one already in the bucket (ending .pdf).", "field": "pdf"}), 400

    product = catalog.create(name, description, cents, kind, pdf_name)
    log.info("Admin products: created %s (%s)", product["id"], name)
    return jsonify({"product": product}), 201


@admin_products.route("/<product_id>/link", methods=["POST"])
@require_admin
@stripe_errors
def make_link(product_id):
    if not _valid_id(product_id):
        return jsonify({"error": "That isn't a Stripe product id (it starts with prod_)."}), 400
    return jsonify({"product": catalog.make_link(product_id)})


@admin_products.route("/<product_id>/archive", methods=["POST"])
@require_admin
@stripe_errors
def archive(product_id):
    if not _valid_id(product_id):
        return jsonify({"error": "That isn't a Stripe product id (it starts with prod_)."}), 400
    catalog.archive(product_id)
    log.info("Admin products: archived %s", product_id)
    return jsonify({"success": True})
