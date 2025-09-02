# routes/student_routes/education.py
from flask import Blueprint, request, jsonify
from extensions import db
from models.education import Education
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

education_bp = Blueprint("education_routes", __name__)

@education_bp.route("/education/<int:student_id>", methods=["GET"])
@jwt_required()
def get_education(student_id):
    try:
        educs = Education.query.filter_by(student_id=student_id).all()
        return jsonify({"educations": [e.to_dict() for e in educs]})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch education info."}), 500

@education_bp.route("/education/<int:student_id>", methods=["PUT"])
@jwt_required()
def save_education(student_id):
    try:
        payload = request.get_json() or {}
        educations = payload.get("educations", [])
        # for simplicity, delete existing and re-create
        Education.query.filter_by(student_id=student_id).delete()
        created = []
        for ed in educations:
            e = Education(
                student_id=student_id,
                level=ed.get("level"),
                institution_name=ed.get("name") or ed.get("institutionName"),
                school_type=ed.get("type") or ed.get("schoolType"),
                exam_year=ed.get("examYear"),
                index_number=ed.get("indexNo") or ed.get("index_number"),
                result_slip_url=ed.get("resultSlipUrl") or ed.get("result_slip_url")
            )
            db.session.add(e)
            created.append(e)
        db.session.commit()
        return jsonify({"success": True, "educations": [c.to_dict() for c in created]})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save education info."}), 500
