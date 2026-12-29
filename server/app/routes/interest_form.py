import logging
from datetime import datetime, timezone

from flask import Blueprint, current_app, jsonify, request

from app.utils.email_utils import send_intake_email
from app.utils import sheets
from app.utils.origins import reject_other_sites
from app.utils.intake import intake_csv, intake_header, intake_row, intake_summary, validate_intake
from app.utils.rate_limit import RateLimit, client_ip

log = logging.getLogger(__name__)

interest_form = Blueprint("interest-form", __name__, url_prefix="/interest-form")
interest_form.before_request(reject_other_sites)

MAX_BODY_BYTES = 32_000
# 5 submissions per IP per 10 minutes
limiter = RateLimit(limit=5, window_seconds=600)


@interest_form.route("/submit-form", methods=["POST"])
def submit_interest_form():
    if request.content_length and request.content_length > MAX_BODY_BYTES:
        return jsonify({"error": "That submission is too large."}), 413

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid submission."}), 400

    # Honeypot: people never see this field, bots fill it in. Pretend it worked.
    if data.get("website"):
        log.info("Interest form: dropped a submission that filled the honeypot")
        return jsonify({"success": True}), 200

    if not limiter.allow(client_ip()):
        return jsonify({"error": "Too many submissions. Please try again in a few minutes."}), 429

    clean, errors = validate_intake(data)
    if errors:
        return jsonify({"error": "Some answers need fixing.", "errors": errors}), 400

    # Keep the submission in two places, so one failing doesn't lose it:
    # an email to the founders (with a CSV) and a row in the Google Sheet.
    emailed = _send_email(clean)
    sheet_id = current_app.config.get("INTAKE_SHEET_ID")
    saved = _add_to_sheet(sheet_id, clean) if sheet_id else False

    if not emailed and not saved:
        return jsonify({"error": "We couldn't send your form. Please try again or email us."}), 502
    return jsonify({"success": True}), 200


def _send_email(clean):
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
    try:
        send_intake_email(
            clean,
            summary=intake_summary(clean),
            csv_bytes=intake_csv(clean),
            csv_name=f"interest-form-{stamp}.csv",
        )
        return True
    except Exception:
        # Log the failure, not the student's details
        log.exception("Interest form: sending the notification email failed")
        return False


def _add_to_sheet(sheet_id, clean):
    try:
        sheets.append_row(sheet_id, intake_header(), intake_row(clean))
        return True
    except Exception:
        log.exception("Interest form: adding the row to the Google Sheet failed")
        return False
