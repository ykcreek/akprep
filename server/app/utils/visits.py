"""
Visitor counts for the admin portal: where people came from, without tracking anyone.

The website sends one "visit" when someone arrives (not on every page), with the page they
landed on, the site that sent them (the referring host only, never the full address) and any
utm_ tags on the link. We only add 1 to counters for that day: no cookies, no IP addresses,
no per-person records. Browsers that send Do Not Track / Global Privacy Control are skipped
by the website.

Counters live in Firestore, one document per UTC day (visits/2026-12-29):
  total, source.<name>, campaign.<name>, landing.<page>
"""
import re
from datetime import datetime, timedelta, timezone

COLLECTION = "visits"

# Referring sites we name. Anything else counts as "other".
REFERRERS = {
    "linkedin": ("linkedin.com", "lnkd.in"),
    "google": ("google.",),
    "bing": ("bing.com",),
    "duckduckgo": ("duckduckgo.com",),
    "instagram": ("instagram.com",),
    "facebook": ("facebook.com", "fb.com", "fb.me"),
    "x": ("t.co", "twitter.com", "x.com"),
    "reddit": ("reddit.com",),
    "youtube": ("youtube.com", "youtu.be"),
    "tiktok": ("tiktok.com",),
    "chatgpt": ("chatgpt.com", "chat.openai.com"),
    "perplexity": ("perplexity.ai",),
    "email": ("mail.google.com", "outlook.live.com", "outlook.office.com", "mail.yahoo.com"),
}
# Our own sites: arriving from one of these is not a new source
OWN_HOSTS = ("vitaprep.org", "vitaprep-staging.web.app", "localhost")

# Pages people can land on, by the first part of the address
LANDINGS = {"", "about-us", "faq", "interest-form", "book", "resources", "thank-you", "essay-review", "privacy", "terms"}

HOST = re.compile(r"^(?=.{4,80}$)([a-z0-9-]+\.)+[a-z]{2,}$")
TAG = re.compile(r"[^a-z0-9_-]+")
BOTS = re.compile(r"bot|crawl|spider|slurp|preview|headless|lighthouse|pingdom|monitor", re.I)


def clean_tag(value, limit=40):
    """A utm_ value as a short, safe counter name: lowercase letters, digits, - and _."""
    if not isinstance(value, str):
        return ""
    return TAG.sub("-", value.strip().lower()).strip("-")[:limit]


def _host_matches(host, pattern):
    if pattern.endswith("."):  # "google." matches google.com, google.co.uk, ...
        return host.startswith(pattern) or f".{pattern}" in f".{host}"
    return host == pattern or host.endswith(f".{pattern}")


def source(utm_source, referrer_host):
    """Where a visit came from: the utm_source tag if there is one, otherwise the referring site."""
    tagged = clean_tag(utm_source, 30)
    if tagged:
        return tagged
    host = referrer_host.strip().lower() if isinstance(referrer_host, str) else ""
    if not host or any(_host_matches(host, own) for own in OWN_HOSTS):
        return "direct"
    for name, patterns in REFERRERS.items():
        if any(_host_matches(host, p) for p in patterns):
            return name
    return "other"


def landing(path):
    """The section of the site a visit landed on: home, faq, resources, ..."""
    first = path.strip("/").split("/", 1)[0].lower() if isinstance(path, str) else ""
    if first not in LANDINGS:
        return "other"
    return first or "home"


def is_bot(user_agent):
    return not user_agent or bool(BOTS.search(user_agent))


def day_key(when=None):
    return (when or datetime.now(timezone.utc)).strftime("%Y-%m-%d")


def referrer(referrer_host):
    """The site a visit came from (host name only, without www.), or "" for none, our own sites and junk."""
    host = referrer_host.strip().lower() if isinstance(referrer_host, str) else ""
    host = host[4:] if host.startswith("www.") else host
    if not HOST.match(host) or any(_host_matches(host, own) for own in OWN_HOSTS):
        return ""
    return host


def counters(utm_source, utm_campaign, referrer_host, path):
    """The counters one visit adds to."""
    out = {("total",): 1, ("source", source(utm_source, referrer_host)): 1, ("landing", landing(path)): 1}
    site = referrer(referrer_host)
    if site:
        out[("referrer", site)] = 1
    campaign = clean_tag(utm_campaign)
    if campaign:
        out[("campaign", campaign)] = 1
    return out


def last_days(days, today=None):
    """The day keys for the last `days` days, oldest first."""
    today = today or datetime.now(timezone.utc)
    return [day_key(today - timedelta(days=n)) for n in range(days - 1, -1, -1)]


def summarize(docs, keys):
    """Per-day totals and overall counts by source, referring site, campaign and landing page."""
    series, totals = [], {"source": {}, "referrer": {}, "campaign": {}, "landing": {}}
    for key in keys:
        doc = docs.get(key, {})
        sources = doc.get("source", {}) if isinstance(doc.get("source"), dict) else {}
        series.append({"date": key, "total": int(doc.get("total", 0)), "sources": sources})
        for group in totals:
            for name, count in (doc.get(group) or {}).items():
                if isinstance(count, int):
                    totals[group][name] = totals[group].get(name, 0) + count
    ranked = {g: sorted(({"name": n, "count": c} for n, c in v.items()), key=lambda r: -r["count"]) for g, v in totals.items()}
    return {"days": series, "total": sum(d["total"] for d in series), **ranked}
