"""
A small in-memory rate limit. Each Cloud Run instance keeps its own counts,
which is enough to stop one person or script flooding the form.
"""
import threading
import time
from collections import defaultdict, deque

from flask import request


class RateLimit:
    def __init__(self, limit, window_seconds):
        self.limit = limit
        self.window = window_seconds
        self._hits = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key):
        now = time.monotonic()
        with self._lock:
            hits = self._hits[key]
            while hits and now - hits[0] > self.window:
                hits.popleft()
            if len(hits) >= self.limit:
                return False
            hits.append(now)
            # Forget idle clients so memory doesn't grow forever
            if len(self._hits) > 10_000:
                for k in [k for k, q in self._hits.items() if not q or now - q[-1] > self.window]:
                    del self._hits[k]
            return True


def client_ip():
    """The caller's IP. Cloud Run's proxy puts it first in X-Forwarded-For."""
    forwarded = request.headers.get("X-Forwarded-For", "")
    return forwarded.split(",")[0].strip() or request.remote_addr or "unknown"
