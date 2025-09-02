# routes/student_routes/institution.py
from flask import Blueprint, request, jsonify
from extensions import db
from models.institution import Institution
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

institution_bp = Blueprint("institution_routes", __name__)

@institution_bp.route("/institution/<int:student_id>", methods=["GET"])
@jwt_required()
def get_institution(student_id):
    try:
        inst = Institution.query.filter_by(student_id=student_id).first()
        return jsonify(inst.to_dict() if inst else {})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch institution info."}), 500

@institution_bp.route("/institution/<int:student_id>", methods=["PUT"])
@jwt_required()
def save_institution(student_id):
    try:
        payload = request.get_json() or {}
        inst = Institution.query.filter_by(student_id=student_id).first()
        if not inst:
            inst = Institution(student_id=student_id)
            db.session.add(inst)

        inst.level = payload.get("level", inst.level)
        inst.institution_name = payload.get("name", inst.institution_name)
        inst.course = payload.get("course", inst.course)
        inst.admission_number = payload.get("admissionNumber", inst.admission_number)
        inst.admission_year = payload.get("admissionYear", inst.admission_year)
        inst.institution_type = payload.get("institutionType", inst.institution_type)
        inst.campus = payload.get("campus", inst.campus)
        inst.mode_of_study = payload.get("modeOfStudy", inst.mode_of_study)
        inst.academic_year = payload.get("academicYear", inst.academic_year)
        inst.semester = payload.get("semester", inst.semester)
        inst.expected_completion = payload.get("expectedCompletion", inst.expected_completion)

        db.session.commit()
        return jsonify({"success": True, "institution": inst.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save institution info."}), 500
