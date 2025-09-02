# routes/admin_routes.py
from flask import Blueprint, request, jsonify
from extensions import db
from models.user import User
from models.student import Student
from models.appeal import Appeal
from models.loan import Loan
from models.disbursement import Disbursement
from models.file import UploadedFile
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import traceback

admin_bp = Blueprint("admin", __name__)

def is_admin_user(user_id):
    user = User.query.get(user_id)
    return user and user.is_admin

# ADMIN login (could be same as /api/auth but for admin panel we provide short endpoint)
@admin_bp.route("/login", methods=["POST"])
def admin_login():
    data = request.get_json() or {}
    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return jsonify({"error": "Email and password required."}), 400
    try:
        user = User.query.filter_by(email=email).first()
        if not user or not user.check_password(password) or not user.is_admin:
            return jsonify({"error": "Invalid admin credentials."}), 401
        token = create_access_token(identity=user.id)
        return jsonify({"token": token, "user": user.to_dict(include_email=True)})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Login failed."}), 500

# Helpers to require admin in-route
def ensure_admin():
    from flask_jwt_extended import get_jwt_identity
    uid = get_jwt_identity()
    if not is_admin_user(uid):
        return False
    return True

# Student lists: scholarship / loan / both
@admin_bp.route("/scholarship", methods=["GET"])
@jwt_required()
def list_scholarship():
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        # For convenience fetch loans with status approved/ scholarship flagged in Loan model or Student. 
        # Here we'll approximate: loans with status 'approved' or appeals etc. Replace with real logic.
        loans = Loan.query.filter(Loan.status != None).all()
        return jsonify([l.to_dict() for l in loans])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch scholarship students"}), 500

@admin_bp.route("/loan", methods=["GET"])
@jwt_required()
def list_loan():
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        loans = Loan.query.all()
        return jsonify([l.to_dict() for l in loans])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch loan students"}), 500

@admin_bp.route("/both", methods=["GET"])
@jwt_required()
def list_both():
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        # Example: return loans where some scholarship flag present — fall back to returning all loans
        loans = Loan.query.all()
        return jsonify([l.to_dict() for l in loans])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch both applications"}), 500

# Approve / Reject endpoints for scholarship/loan/both
@admin_bp.route("/scholarship/<int:id>/approve", methods=["POST"])
@jwt_required()
def approve_scholarship(id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        # This example toggles a Loan row; adapt if you use a separate Scholarship model
        loan = Loan.query.get(id)
        if not loan:
            return jsonify({"error": "Record not found."}), 404
        loan.status = "approved"
        db.session.commit()
        return jsonify({"success": True, "loan": loan.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to approve."}), 500

@admin_bp.route("/scholarship/<int:id>/reject", methods=["POST"])
@jwt_required()
def reject_scholarship(id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        loan = Loan.query.get(id)
        if not loan:
            return jsonify({"error": "Record not found."}), 404
        loan.status = "rejected"
        db.session.commit()
        return jsonify({"success": True, "loan": loan.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to reject."}), 500

@admin_bp.route("/loan/<int:id>/approve", methods=["POST"])
@jwt_required()
def approve_loan(id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        loan = Loan.query.get(id)
        if not loan:
            return jsonify({"error": "Not found."}), 404
        loan.status = "approved"
        db.session.commit()
        return jsonify({"success": True, "loan": loan.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to approve loan."}), 500

@admin_bp.route("/loan/<int:id>/reject", methods=["POST"])
@jwt_required()
def reject_loan(id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        loan = Loan.query.get(id)
        if not loan:
            return jsonify({"error": "Not found."}), 404
        loan.status = "rejected"
        db.session.commit()
        return jsonify({"success": True})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to reject loan."}), 500

@admin_bp.route("/both/<int:id>/approve", methods=["POST"])
@jwt_required()
def approve_both(id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        loan = Loan.query.get(id)
        if not loan:
            return jsonify({"error": "Not found."}), 404
        loan.status = "approved"
        db.session.commit()
        return jsonify({"success": True})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to approve both."}), 500

@admin_bp.route("/both/<int:id>/reject", methods=["POST"])
@jwt_required()
def reject_both(id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        loan = Loan.query.get(id)
        if not loan:
            return jsonify({"error": "Not found."}), 404
        loan.status = "rejected"
        db.session.commit()
        return jsonify({"success": True})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to reject both."}), 500

# Appeals admin endpoints
@admin_bp.route("/appeals", methods=["GET"])
@jwt_required()
def admin_list_appeals():
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        appeals = Appeal.query.order_by(Appeal.created_at.desc()).all()
        return jsonify([a.to_dict() for a in appeals])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch appeals."}), 500

@admin_bp.route("/appeals/<int:appeal_id>/resolve", methods=["POST"])
@jwt_required()
def admin_resolve_appeal(appeal_id):
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    data = request.get_json() or {}
    status = data.get("status", "reviewed")  # reviewed/approved/rejected
    response = data.get("response", "")
    try:
        appeal = Appeal.query.get(appeal_id)
        if not appeal:
            return jsonify({"error": "Appeal not found."}), 404
        appeal.status = status
        appeal.response = response
        db.session.commit()
        return jsonify({"success": True, "appeal": appeal.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to resolve appeal."}), 500

# Disbursement endpoints
@admin_bp.route("/disburse", methods=["POST"])
@jwt_required()
def admin_disburse():
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    data = request.get_json() or {}
    payments = data.get("payments", [])  # expect list of {student_id, amount, method, reference}
    created = []
    try:
        for p in payments:
            d = Disbursement(
                student_id=p.get("student_id"),
                amount=p.get("amount"),
                method=p.get("method", "Bank Transfer"),
                status=p.get("status", "Completed"),
                reference=p.get("reference"),
                date=p.get("date") or None,
                metadata=p.get("metadata"),
            )
            db.session.add(d)
            created.append(d)
        db.session.commit()
        return jsonify({"success": True, "created": [c.to_dict() for c in created]})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Disbursement failed."}), 500

@admin_bp.route("/disbursement-progress", methods=["GET"])
@jwt_required()
def admin_disbursement_progress():
    if not ensure_admin():
        return jsonify({"error": "Admin required."}), 403
    try:
        disb = Disbursement.query.order_by(Disbursement.created_at.desc()).limit(200).all()
        return jsonify([d.to_dict() for d in disb])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch disbursement progress."}), 500
