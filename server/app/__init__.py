from flask import Flask
from flask_cors import CORS
from .config import load_config
from .routes.interest_form import interest_form
from .routes.stripe_webhook import stripe_webhook
from .routes.signup import signup
from .routes.essay_review import essay_review

def create_app():
    app = Flask(__name__, static_folder=None)
    load_config(app)

    # Only our own sites' pages may call the browser-facing routes; the Stripe webhook isn't for browsers
    sites = {"origins": app.config["ALLOWED_ORIGINS"]}
    CORS(app, resources={r"/interest-form/*": sites, r"/signup/*": sites, r"/essay-review/*": sites})

    app.register_blueprint(interest_form)
    app.register_blueprint(stripe_webhook)
    app.register_blueprint(signup)
    app.register_blueprint(essay_review)

    @app.route("/")
    def root():
        return {"message": "You have reached vita-prep server API"}

    return app
