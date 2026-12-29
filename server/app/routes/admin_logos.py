"""
School logos on the home page ("Our Community of Acceptances"), managed from the admin portal.

  GET    /admin/logos             the logos, in order
  POST   /admin/logos             add one (multipart form: name, file)
  DELETE /admin/logos/<id>        remove one
  POST   /admin/logos/order       reorder ({"ids": [...]} in the new order)

Images go to the public SITE_ASSETS_BUCKET (logos/<id>.<ext>); Firestore's "logos" collection
holds each logo's school name, file and position. The website reads the list from
GET /site/logos (app/routes/site.py).
"""
import logging
import secrets
import time

from flask import Blueprint, current_app, jsonify, request

from app.utils import firestore, storage
from app.utils.admin_auth import require_admin
from app.utils.origins import reject_other_sites

log = logging.getLogger(__name__)

admin_logos = Blueprint("admin_logos", __name__, url_prefix="/admin/logos")
admin_logos.before_request(reject_other_sites)

COLLECTION = "logos"
MAX_IMAGE_BYTES = 2_000_000
MAX_NAME = 80
# Raster images only. SVG can carry scripts, so it isn't accepted.
SIGNATURES = (
    (b"\x89PNG\r\n\x1a\n", "png", "image/png"),
    (b"\xff\xd8\xff", "jpg", "image/jpeg"),
)


def sniff(data):
    """(extension, content type) from the file's own bytes, or None if it isn't an image we take."""
    for magic, ext, mime in SIGNATURES:
        if data.startswith(magic):
            return ext, mime
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp", "image/webp"
    if data[4:8] == b"ftyp" and data[8:12] in (b"avif", b"avis"):
        return "avif", "image/avif"
    return None


def _bucket():
    return current_app.config.get("SITE_ASSETS_BUCKET", "")


def ordered(docs):
    """[{id, name, url}] sorted by position, then age."""
    bucket = _bucket()
    rows = sorted(docs.items(), key=lambda kv: (kv[1].get("order", 0), kv[1].get("createdAt", 0)))
    return [{"id": i, "name": d.get("name", ""), "url": storage.public_url(bucket, d.get("file", ""))} for i, d in rows]


@admin_logos.route("", methods=["GET"])
@require_admin
def list_logos():
    try:
        return jsonify({"logos": ordered(firestore.list_all(COLLECTION))})
    except Exception:
        log.exception("Admin logos: listing failed")
        return jsonify({"error": "Couldn't load the logos. Please try again."}), 502


@admin_logos.route("", methods=["POST"])
@require_admin
def add_logo():
    if not _bucket():
        return jsonify({"error": "Logo uploads aren't set up yet (SITE_ASSETS_BUCKET)."}), 503
    if request.content_length and request.content_length > MAX_IMAGE_BYTES + 10_000:
        return jsonify({"error": "That image is too large. Use one under 2 MB."}), 413
    name = (request.form.get("name") or "").strip()
    upload = request.files.get("file")
    if not name or len(name) > MAX_NAME:
        return jsonify({"error": "Enter the school's name (up to 80 characters).", "field": "name"}), 400
    if not upload:
        return jsonify({"error": "Choose an image file.", "field": "file"}), 400
    data = upload.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        return jsonify({"error": "That image is too large. Use one under 2 MB.", "field": "file"}), 413
    kind = sniff(data)
    if not kind:
        return jsonify({"error": "Use a PNG, JPG, WebP or AVIF image.", "field": "file"}), 400

    ext, mime = kind
    logo_id = secrets.token_hex(8)
    file_name = f"logos/{logo_id}.{ext}"
    try:
        existing = firestore.list_all(COLLECTION)
        position = max((d.get("order", 0) for d in existing.values()), default=-1) + 1
        # Each upload has its own name, so browsers may cache it for good
        storage.upload(_bucket(), file_name, data, mime, cache_control="public, max-age=31536000, immutable")
        firestore.create(COLLECTION, logo_id, {"name": name, "file": file_name, "order": position, "createdAt": int(time.time())})
    except Exception:
        log.exception("Admin logos: adding %s failed", name)
        return jsonify({"error": "Couldn't add the logo. Please try again."}), 502
    log.info("Admin logos: added %s", name)
    return jsonify({"logo": {"id": logo_id, "name": name, "url": storage.public_url(_bucket(), file_name)}}), 201


@admin_logos.route("/<logo_id>", methods=["DELETE"])
@require_admin
def remove_logo(logo_id):
    if not logo_id.isalnum() or len(logo_id) > 40:
        return jsonify({"error": "Not found."}), 404
    try:
        doc = firestore.get(COLLECTION, logo_id)
        if doc is None:
            return jsonify({"error": "That logo is already gone."}), 404
        firestore.delete(COLLECTION, logo_id)
        if doc.get("file", "").startswith("logos/"):
            storage.delete(_bucket(), doc["file"])
    except Exception:
        log.exception("Admin logos: removing %s failed", logo_id)
        return jsonify({"error": "Couldn't remove the logo. Please try again."}), 502
    log.info("Admin logos: removed %s", doc.get("name"))
    return jsonify({"success": True})


@admin_logos.route("/order", methods=["POST"])
@require_admin
def reorder():
    data = request.get_json(silent=True)
    ids = data.get("ids") if isinstance(data, dict) else None
    if not isinstance(ids, list) or not all(isinstance(i, str) for i in ids) or len(ids) > 200:
        return jsonify({"error": "Invalid request."}), 400
    try:
        existing = firestore.list_all(COLLECTION)
        if set(ids) != set(existing):
            return jsonify({"error": "The logos changed meanwhile. Reload and try again."}), 409
        for position, logo_id in enumerate(ids):
            if existing[logo_id].get("order") != position:
                firestore.update(COLLECTION, logo_id, {"order": position})
    except Exception:
        log.exception("Admin logos: reordering failed")
        return jsonify({"error": "Couldn't save the order. Please try again."}), 502
    return jsonify({"success": True})
