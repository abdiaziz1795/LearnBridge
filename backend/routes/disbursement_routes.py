# routes/disbursement_routes.py
from flask import Blueprint, jsonify
from extensions import db
from models.disbursement import Disbursement
from models.student import Student
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

disbursement_bp = Blueprint("disbursement", __name__)

@disbursement_bp.route("/disbursement-progress", methods=["GET"])
@jwt_required()
def student_disbursement_progress():
    """
    GET /admin/disbursement-progress  (also used by admin above)
    or GET /api/student/disbursement-progress (if mounted differently)
    Here we return disbursements for the authenticated student (if not admin).
    """
    try:
        uid = get_jwt_identity()
        # If admin, return all (admin endpoints are in admin_routes).
        # For students, try to fetch their student record and its disbursements.
        student = Student.query.filter_by(user_id=uid).first()
        if not student:
            return jsonify({"error": "Student profile not found."}), 404
        disb = Disbursement.query.filter_by(student_id=student.id).order_by(Disbursement.date.desc()).all()
        return jsonify([d.to_dict() for d in disb])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch disbursement progress."}), 500
