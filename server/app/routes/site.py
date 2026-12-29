"""
Public routes the website calls on every visit.

  GET  /site/logos   the school logos for the home page (cached for a minute)
  POST /site/visit   counts one visit: where it came from and where it landed (see app/utils/visits.py)
"""
import json
import logging

from flask import Blueprint, jsonify, request

from app.routes.admin_logos import COLLECTION as LOGOS, ordered
from app.utils import firestore, visits
from app.utils.origins import reject_other_sites
from app.utils.rate_limit import RateLimit, client_ip

log = logging.getLogger(__name__)

site = Blueprint("site", __name__, url_prefix="/site")
site.before_request(reject_other_sites)

# A visit is one request when someone arrives; more than this from one IP is noise
visit_limiter = RateLimit(limit=20, window_seconds=600)


@site.route("/logos")
def logos():
    try:
        found = [{"name": logo["name"], "url": logo["url"]} for logo in ordered(firestore.list_all(LOGOS))]
    except Exception:
        log.exception("Site: listing logos failed")
        return jsonify({"error": "Unavailable."}), 502
    response = jsonify({"logos": found})
    response.headers["Cache-Control"] = "public, max-age=60"
    return response


@site.route("/visit", methods=["POST"])
def visit():
    # Always "no content": a visit counter has nothing to say back, and failures don't matter to the visitor
    done = ("", 204)
    if request.content_length and request.content_length > 2_000:
        return done
    if visits.is_bot(request.headers.get("User-Agent", "")) or not visit_limiter.allow(client_ip()):
        return done
    try:
        # Sent with navigator.sendBeacon as text, so read the body ourselves
        data = json.loads(request.get_data(as_text=True) or "{}")
    except ValueError:
        return done
    if not isinstance(data, dict):
        return done
    counters = visits.counters(data.get("utm_source"), data.get("utm_campaign"), data.get("ref"), data.get("path"))
    try:
        firestore.increment(visits.COLLECTION, visits.day_key(), counters)
    except Exception:
        log.exception("Site: counting a visit failed")
    return done
