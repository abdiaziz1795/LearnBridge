# routes/student_routes/complete_profile.py
from flask import Blueprint, request, jsonify, current_app
from extensions import db
from models.student import Student
from models.personal_info import PersonalInfo
from models.residence import Residence
from models.education import Education
from models.institution import Institution
from models.parents import Parents
from models.guarantor import Guarantor
from models.payment import PaymentDetails
from models.loan import Loan
from services.email_service import send_email if False else None
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

complete_profile_bp = Blueprint("complete_profile", __name__)

@complete_profile_bp.route("/complete-profile", methods=["GET"])
@jwt_required(optional=True)
def get_profile_completion():
    """
    GET /api/student/complete-profile
    Return a quick snapshot for the frontend to compute progress
    """
    try:
        uid = get_jwt_identity()
        if not uid:
            return jsonify({"studentData": {}, "fundingOption": "BOTH", "consentAgreed": False})
        student = Student.query.filter_by(user_id=uid).first()
        if not student:
            return jsonify({"studentData": {}, "fundingOption": "BOTH", "consentAgreed": False})

        # Compose a minimal map similar to frontend's expectation
        studentData = {}
        if student.personal_info:
            studentData["personalInfo"] = student.personal_info.to_dict()
        if student.residence:
            studentData["residence"] = student.residence.to_dict()
        if student.educations:
            studentData["education"] = [e.to_dict() for e in student.educations]
        if student.institution:
            studentData["institution"] = student.institution.to_dict()
        if student.parents:
            studentData["parents"] = student.parents.to_dict()

        # Example persisted options might be in student metadata; fallback defaults
        return jsonify({"studentData": studentData, "fundingOption": "BOTH", "consentAgreed": False})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to get profile completion."}), 500

@complete_profile_bp.route("/complete-profile", methods=["POST"])
@jwt_required()
def save_complete_profile():
    """
    POST /api/student/complete-profile
    Body: full submission payload — store as appropriate and trigger email if scholarship
    """
    try:
        uid = get_jwt_identity()
        data = request.get_json() or {}
        # Find student
        student = Student.query.filter_by(user_id=uid).first()
        if not student:
            return jsonify({"error": "Student not found."}), 404

        # For demonstration, save a Loan or mark application complete
        funding = data.get("fundingOption", "BOTH")
        consent = data.get("consentAgreed", False)

        # persist as a Loan application if requested
        if funding in ("LOAN", "BOTH"):
            loan = Loan(student_id=student.id, amount=data.get("requestedAmount", None), status="pending")
            db.session.add(loan)
            db.session.commit()

        # If scholarship-only, optionally send an email (using email service)
        if funding == "SCHOLARSHIP":
            try:
                email = student.user.email if student.user else None
                if email and send_email:
                    send_email(to=email, subject="Scholarship application received", body="Your scholarship application has been received.")
            except Exception:
                current_app.logger.exception("Scholarship email failed")

        return jsonify({"success": True})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to finalize profile."}), 500
