# routes/student_routes/parents.py
from flask import Blueprint, request, jsonify
from extensions import db
from models.parents import Parents
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

parents_bp = Blueprint("parents_routes", __name__)

@parents_bp.route("/parents/<int:student_id>", methods=["GET"])
@jwt_required()
def get_parents(student_id):
    try:
        p = Parents.query.filter_by(student_id=student_id).first()
        return jsonify(p.to_dict() if p else {})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch parents info."}), 500

@parents_bp.route("/parents/<int:student_id>", methods=["PUT"])
@jwt_required()
def save_parents(student_id):
    try:
        payload = request.get_json() or {}
        p = Parents.query.filter_by(student_id=student_id).first()
        if not p:
            p = Parents(student_id=student_id)
            db.session.add(p)

        p.marital_status = payload.get("maritalStatus", p.marital_status)
        father = payload.get("father", {})
        mother = payload.get("mother", {})

        p.father_full_name = father.get("fullName", p.father_full_name) if isinstance(father, dict) else p.father_full_name
        p.father_id_number = father.get("idNumber", p.father_id_number) if isinstance(father, dict) else p.father_id_number
        p.father_pin = father.get("pinNo", p.father_pin) if isinstance(father, dict) else p.father_pin
        p.father_telephone = father.get("telephone", p.father_telephone) if isinstance(father, dict) else p.father_telephone
        p.father_employer = father.get("employer", p.father_employer) if isinstance(father, dict) else p.father_employer
        p.father_occupation = father.get("occupation", p.father_occupation) if isinstance(father, dict) else p.father_occupation
        p.father_address = father.get("address", p.father_address) if isinstance(father, dict) else p.father_address

        p.mother_full_name = mother.get("fullName", p.mother_full_name) if isinstance(mother, dict) else p.mother_full_name
        p.mother_id_number = mother.get("idNumber", p.mother_id_number) if isinstance(mother, dict) else p.mother_id_number
        p.mother_pin = mother.get("pinNo", p.mother_pin) if isinstance(mother, dict) else p.mother_pin
        p.mother_telephone = mother.get("telephone", p.mother_telephone) if isinstance(mother, dict) else p.mother_telephone
        p.mother_employer = mother.get("employer", p.mother_employer) if isinstance(mother, dict) else p.mother_employer
        p.mother_occupation = mother.get("occupation", p.mother_occupation) if isinstance(mother, dict) else p.mother_occupation
        p.mother_address = mother.get("address", p.mother_address) if isinstance(mother, dict) else p.mother_address

        db.session.commit()
        return jsonify({"success": True, "parents": p.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save parents info."}), 500
