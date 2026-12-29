from flask import Flask
from flask_cors import CORS
from .config import load_config
from .routes.interest_form import interest_form
from .routes.stripe_webhook import stripe_webhook

def create_app():
    app = Flask(__name__, static_folder=None)
    load_config(app)

    # Only our own sites' pages may call the interest form; the Stripe webhook isn't for browsers
    CORS(app, resources={r"/interest-form/*": {"origins": app.config["ALLOWED_ORIGINS"]}})

    app.register_blueprint(interest_form)
    app.register_blueprint(stripe_webhook)

    @app.route("/")
    def root():
        return {"message": "You have reached vita-prep server API"}

    return app
