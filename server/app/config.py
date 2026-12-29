import os
from dotenv import load_dotenv
from flask_mail import Mail

load_dotenv()

mail = Mail()

def load_config(app):
    app.config["MAIL_SERVER"] = "smtp.gmail.com"
    app.config["MAIL_PORT"] = 587
    app.config["MAIL_USE_TLS"] = True
    app.config["MAIL_USERNAME"] = os.getenv("EMAIL_ADDRESS")
    app.config["MAIL_PASSWORD"] = os.getenv("EMAIL_PASSWORD")
    app.config["MAIL_DEFAULT_SENDER"] = os.getenv("EMAIL_ADDRESS")
    # Who gets new interest forms (comma-separated). Defaults to EMAIL_ADDRESS.
    app.config["INTAKE_NOTIFY_TO"] = os.getenv("INTAKE_NOTIFY_TO", "")
    # Google Sheet that collects every interest form (the long id in its URL). Optional.
    app.config["INTAKE_SHEET_ID"] = os.getenv("INTAKE_SHEET_ID", "")

    mail.init_app(app)
