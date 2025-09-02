# routes/student_routes/residence.py
from flask import Blueprint, request, jsonify
from extensions import db
from models.residence import Residence
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

residence_bp = Blueprint("residence_routes", __name__)

@residence_bp.route("/residence/<int:student_id>", methods=["GET"])
@jwt_required()
def get_residence(student_id):
    try:
        r = Residence.query.filter_by(student_id=student_id).first()
        return jsonify(r.to_dict() if r else {})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch residence info."}), 500

@residence_bp.route("/residence/<int:student_id>", methods=["PUT"])
@jwt_required()
def save_residence(student_id):
    try:
        payload = request.get_json() or {}
        r = Residence.query.filter_by(student_id=student_id).first()
        if not r:
            r = Residence(student_id=student_id)
            db.session.add(r)

        r.county = payload.get("county", r.county)
        r.constituency = payload.get("constituency", r.constituency)
        r.division = payload.get("division", r.division)
        r.location = payload.get("location", r.location)
        r.ward = payload.get("ward", r.ward)
        r.sub_location = payload.get("subLocation", r.sub_location)
        r.village = payload.get("village", r.village)
        r.nearest_primary_school = payload.get("nearestPrimarySchool", r.nearest_primary_school)
        r.house_number = payload.get("houseNumber", r.house_number)
        r.nearest_street = payload.get("nearestStreet", r.nearest_street)
        r.postal_code = payload.get("postalCode", r.postal_code)
        r.town = payload.get("town", r.town)

        db.session.commit()
        return jsonify({"success": True, "residence": r.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save residence."}), 500
