from functools import wraps
from flask import request, jsonify

def student_required(f):
    """Middleware to allow only student users."""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = getattr(request, "user", None)
        if not user or user.get("role") != "student":
            return jsonify({"error": "Student access required"}), 403
        return f(*args, **kwargs)
    return decorated
