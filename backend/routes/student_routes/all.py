# routes/student_routes/all.py
from flask import Blueprint, jsonify
from models.student import Student
from models.personal_info import PersonalInfo
from models.residence import Residence
from models.education import Education
from models.institution import Institution
from models.parents import Parents
from models.guarantor import Guarantor
from models.payment import PaymentDetails
from models.file import UploadedFile

from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback

all_bp = Blueprint("student_all", __name__)

@all_bp.route("/all/<int:student_id>", methods=["GET"])
@jwt_required()
def get_all_student_data(student_id):
    """
    GET /api/student/all/<studentId>
    Returns all related data for the student (useful for prefill)
    """
    try:
        student = Student.query.get(student_id)
        if not student:
            return jsonify({"error": "Student not found"}), 404

        personal = PersonalInfo.query.filter_by(student_id=student_id).first()
        residence = Residence.query.filter_by(student_id=student_id).first()
        educations = Education.query.filter_by(student_id=student_id).all()
        institution = Institution.query.filter_by(student_id=student_id).first()
        parents = Parents.query.filter_by(student_id=student_id).first()
        guarantors = Guarantor.query.filter_by(student_id=student_id).all()
        payment = PaymentDetails.query.filter_by(student_id=student_id).first()
        files = UploadedFile.query.filter_by(student_id=student_id).all()

        return jsonify({
            "student": student.to_dict(include_user=True),
            "personal": personal.to_dict() if personal else {},
            "residence": residence.to_dict() if residence else {},
            "educations": [e.to_dict() for e in educations],
            "institution": institution.to_dict() if institution else {},
            "parents": parents.to_dict() if parents else {},
            "guarantors": [g.to_dict() for g in guarantors],
            "payment": payment.to_dict() if payment else {},
            "files": [f.to_dict() for f in files],
        })
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch student data."}), 500
