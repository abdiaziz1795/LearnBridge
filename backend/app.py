from flask import Flask
from flask_cors import CORS
from extensions import db, migrate, mail
from config import Config
from routes import register_routes

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    mail.init_app(app)

    # Enable CORS
    CORS(app)

    # Register routes
    register_routes(app)

    # Create database tables if they don't exist
    with app.app_context():
        db.create_all()

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
