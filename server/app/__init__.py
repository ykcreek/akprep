from flask import Flask
from flask_cors import CORS
from .config import load_config
from .routes.interest_form import interest_form

def create_app():
    app = Flask(__name__, static_folder=None)
    load_config(app)

    CORS(app)

    app.register_blueprint(interest_form)

    @app.route("/")
    def root():
        return {"message": "You have reached vita-prep server API"}

    return app
