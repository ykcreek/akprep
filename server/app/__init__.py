from flask import Flask
from flask_cors import CORS
from .config import load_config
from .routes.interest_form import interest_form
from .routes.stripe_webhook import stripe_webhook
from .routes.signup import signup
from .routes.essay_review import essay_review
from .routes.admin import admin
from .routes.admin_logos import admin_logos
from .routes.admin_products import admin_products
from .routes.site import site

def create_app():
    app = Flask(__name__, static_folder=None)
    load_config(app)

    # Only our own sites' pages may call the browser-facing routes; the Stripe webhook isn't for browsers
    sites = {"origins": app.config["ALLOWED_ORIGINS"]}
    CORS(
        app,
        resources={
            r"/interest-form/*": sites,
            r"/signup/*": sites,
            r"/essay-review/*": sites,
            r"/site/*": sites,
            # The admin portal sends its pass in the Authorization header
            r"/admin/*": {**sites, "allow_headers": ["Authorization", "Content-Type"], "max_age": 600},
        },
    )

    app.register_blueprint(interest_form)
    app.register_blueprint(stripe_webhook)
    app.register_blueprint(signup)
    app.register_blueprint(essay_review)
    app.register_blueprint(admin)
    app.register_blueprint(admin_logos)
    app.register_blueprint(admin_products)
    app.register_blueprint(site)

    @app.route("/")
    def root():
        return {"message": "You have reached vita-prep server API"}

    return app
