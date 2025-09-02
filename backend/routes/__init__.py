# routes/__init__.py
from flask import Blueprint

def register_routes(app):
    # import here to avoid circular imports
    from .auth_routes import auth_bp
    from .admin_routes import admin_bp
    from .disbursement_routes import disbursement_bp
    from .funds_appeal_routes import funds_appeal_bp
    from .loan_routes import loan_bp
    from .quiz_routes import quiz_bp
    from .student_routes.personal import personal_bp
    from .student_routes.residence import residence_bp
    from .student_routes.education import education_bp
    from .student_routes.institution import institution_bp
    from .student_routes.parents import parents_bp
    from .student_routes.upload import upload_bp
    from .student_routes.all import all_bp
    from .student_routes.complete_profile import complete_profile_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    app.register_blueprint(disbursement_bp, url_prefix="/admin")
    app.register_blueprint(funds_appeal_bp, url_prefix="/api")
    app.register_blueprint(loan_bp, url_prefix="/api/student/loan")
    app.register_blueprint(quiz_bp, url_prefix="/api/student/quiz")
    app.register_blueprint(personal_bp, url_prefix="/api/student")
    app.register_blueprint(residence_bp, url_prefix="/api/student")
    app.register_blueprint(education_bp, url_prefix="/api/student")
    app.register_blueprint(institution_bp, url_prefix="/api/student")
    app.register_blueprint(parents_bp, url_prefix="/api/student")
    app.register_blueprint(upload_bp, url_prefix="/api/student")
    app.register_blueprint(all_bp, url_prefix="/api/student")
    app.register_blueprint(complete_profile_bp, url_prefix="/api/student")
