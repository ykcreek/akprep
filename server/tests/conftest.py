import os

# Importing the app package loads every route; some read these at import time.
os.environ.setdefault("API_KEY", "test-key")
