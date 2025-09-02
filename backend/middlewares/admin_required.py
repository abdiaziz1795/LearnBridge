from functools import wraps
from flask import request, jsonify

def admin_required(f):
    """Middleware to allow only admin users."""
    @wraps(f)
    def decorated(*args, **kwargs):
        user = getattr(request, "user", None)
        if not user or user.get("role") != "admin":
            return jsonify({"error": "Admin access required"}), 403
        return f(*args, **kwargs)
    return decorated
