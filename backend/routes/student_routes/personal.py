# routes/student_routes/personal.py
from flask import Blueprint, request, jsonify
from extensions import db
from models.personal_info import PersonalInfo
from models.student import Student
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

personal_bp = Blueprint("personal_routes", __name__)

@personal_bp.route("/personal/<int:student_id>", methods=["GET"])
@jwt_required()
def get_personal(student_id):
    try:
        pi = PersonalInfo.query.filter_by(student_id=student_id).first()
        if not pi:
            return jsonify({}), 200
        return jsonify(pi.to_dict())
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch personal info."}), 500

@personal_bp.route("/personal/<int:student_id>", methods=["PUT"])
@jwt_required()
def save_personal(student_id):
    try:
        payload = request.get_json() or {}
        pi = PersonalInfo.query.filter_by(student_id=student_id).first()
        if not pi:
            pi = PersonalInfo(student_id=student_id)
            db.session.add(pi)

        # map fields safely
        pi.first_name = payload.get("firstName", pi.first_name)
        pi.middle_name = payload.get("middleName", pi.middle_name)
        pi.last_name = payload.get("lastName", pi.last_name)
        pi.kcse_number = payload.get("kcseNumber", pi.kcse_number)
        pi.birth_certificate_number = payload.get("birthCertificateNumber", pi.birth_certificate_number)
        pi.telephone = payload.get("telephone", pi.telephone)
        pi.gender = payload.get("gender", pi.gender)
        pi.passport_url = payload.get("passportUrl", pi.passport_url)
        pi.birth_cert_url = payload.get("birthCertUrl", pi.birth_cert_url)

        db.session.commit()
        return jsonify({"success": True, "personal": pi.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save personal info."}), 500
