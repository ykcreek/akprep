# Server tests

From `server/`, using Python 3.10 to 3.12. grpcio has no wheels for newer versions yet.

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
