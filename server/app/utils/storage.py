"""
Google Cloud Storage: reads the private PDF bucket, and writes the public site-assets bucket.

What the server may touch is decided by its roles on each bucket: "Storage Object Viewer"
on the PDF bucket (plus "Storage Object Creator" if admins upload product PDFs), and
"Storage Object Admin" on the site-assets bucket.
"""
import json
import secrets
from urllib.parse import quote

from app.utils import google_api

API = "https://storage.googleapis.com/storage/v1/b"
UPLOAD_API = "https://storage.googleapis.com/upload/storage/v1/b"
PUBLIC = "https://storage.googleapis.com"


class FileTooLarge(Exception):
    pass


def download(bucket, name, max_bytes, session=None):
    """Return the file's bytes. Raises if it is missing, unreadable or larger than max_bytes."""
    session = session or google_api.session()
    url = f"{API}/{quote(bucket, safe='')}/o/{quote(name, safe='')}"
    response = session.get(url, params={"alt": "media"}, timeout=30, stream=True)
    try:
        response.raise_for_status()
        data = bytearray()
        for chunk in response.iter_content(64 * 1024):
            data += chunk
            if len(data) > max_bytes:
                raise FileTooLarge(name)
        return bytes(data)
    finally:
        response.close()


def upload(bucket, name, data, content_type, cache_control=None, session=None):
    """Write a file (replacing any with the same name)."""
    session = session or google_api.session()
    metadata = {"name": name, "contentType": content_type}
    if cache_control:
        metadata["cacheControl"] = cache_control
    # A multipart upload carries the file and its settings (type, caching) in one request
    boundary = secrets.token_hex(16)
    body = (
        f"--{boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n{json.dumps(metadata)}\r\n"
        f"--{boundary}\r\nContent-Type: {content_type}\r\n\r\n"
    ).encode() + data + f"\r\n--{boundary}--\r\n".encode()
    response = session.post(
        f"{UPLOAD_API}/{quote(bucket, safe='')}/o",
        params={"uploadType": "multipart"},
        data=body,
        headers={"Content-Type": f"multipart/related; boundary={boundary}"},
        timeout=60,
    )
    response.raise_for_status()


def delete(bucket, name, session=None):
    """Remove a file. A file that is already gone is not an error."""
    session = session or google_api.session()
    response = session.delete(f"{API}/{quote(bucket, safe='')}/o/{quote(name, safe='')}", timeout=15)
    if response.status_code != 404:
        response.raise_for_status()


def public_url(bucket, name):
    """The address of a file in a public bucket."""
    return f"{PUBLIC}/{bucket}/{quote(name)}"
