# Server tests

From `server/`, using Python 3.10 or newer (tested on 3.12 and 3.15).

```sh
pip install -r requirements.txt -r requirements-dev.txt
python -m pytest tests
```

The interest-form tests send no real email: while `TESTING` is on, Flask-Mail records the messages instead of sending them.

## Settings for the interest form

| Variable | Purpose |
|---|---|
| `EMAIL_ADDRESS`, `EMAIL_PASSWORD` | The Gmail account that sends the email (already set on Cloud Run) |
| `INTAKE_NOTIFY_TO` | Optional. Who receives new forms, comma-separated. Defaults to `EMAIL_ADDRESS` |
