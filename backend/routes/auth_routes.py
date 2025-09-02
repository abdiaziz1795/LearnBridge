# routes/auth_routes.py
from flask import Blueprint, request, jsonify
from extensions import db, jwt
from models.user import User
from models.student import Student
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta
import traceback

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/register", methods=["POST"])
def register():
    """
    POST /api/auth/register
    Body: { email, password, reg_number?, phone? }
    """
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    reg_number = data.get("reg_number")
    phone = data.get("phone")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    try:
        if User.query.filter_by(email=email).first():
            return jsonify({"error": "Email already registered."}), 400

        u = User(email=email)
        u.set_password(password)
        db.session.add(u)
        db.session.commit()

        # create an associated Student row
        s = Student(user_id=u.id, reg_number=reg_number, phone=phone)
        db.session.add(s)
        db.session.commit()

        token = create_access_token(identity=u.id, expires_delta=timedelta(days=7))
        return jsonify({"token": token, "user": u.to_dict(include_email=True), "studentId": s.id})
    except Exception as e:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Registration failed."}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    """
    POST /api/auth/login
    Body: { email, password }
    """
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    try:
        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password):
            return jsonify({"error": "Invalid credentials."}), 401

        token = create_access_token(identity=user.id, expires_delta=timedelta(days=7))
        student_id = user.student.id if user.student else None
        return jsonify({"token": token, "user": user.to_dict(include_email=True), "studentId": student_id})
    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": "Login failed."}), 500


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    """
    GET /api/auth/me
    returns basic user + student mapping
    """
    try:
        uid = get_jwt_identity()
        user = User.query.get(uid)
        if not user:
            return jsonify({"error": "User not found."}), 404

        student_id = user.student.id if user.student else None
        return jsonify({"user": user.to_dict(include_email=True), "studentId": student_id})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Could not fetch user."}), 500
