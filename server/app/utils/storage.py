"""
Reads files from a private Google Cloud Storage bucket.

The bucket is not public: only the server's Google identity can read it, and only
with the "Storage Object Viewer" role on that bucket.
"""
from urllib.parse import quote

from app.utils import google_api

API = "https://storage.googleapis.com/storage/v1/b"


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
