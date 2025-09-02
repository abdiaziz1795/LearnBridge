# routes/funds_appeal_routes.py
from flask import Blueprint, request, jsonify, current_app
from extensions import db
from models.appeal import Appeal
from models.student import Student
from models.file import UploadedFile
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback
import os
from werkzeug.utils import secure_filename

funds_appeal_bp = Blueprint("funds_appeal", __name__)

# Try to use storage_service if available
try:
    from services.storage_service import save_file as storage_save_file
except Exception:
    storage_save_file = None

def save_local_file(file, subfolder="appeals"):
    uploads_dir = current_app.config.get("UPLOADS_DIR", "uploads")
    folder = os.path.join(uploads_dir, subfolder)
    os.makedirs(folder, exist_ok=True)
    filename = secure_filename(file.filename)
    path = os.path.join(folder, filename)
    file.save(path)
    # return path (relative) or full URL if you serve uploads via static route
    return path

@funds_appeal_bp.route("/funds-appeal", methods=["POST"])
@jwt_required(optional=True)
def submit_funds_appeal():
    """
    POST /api/funds-appeal
    form-data: name, regNumber, year, reason, amount, supportingDoc (file), guarantors (json), payment (json)
    Auth optional — if JWT present, associate with student.
    """
    try:
        user_id = get_jwt_identity()
        student = None
        if user_id:
            student = Student.query.filter_by(user_id=user_id).first()

        # read form fields
        name = request.form.get("name") or request.form.get("fullName")
        reg_number = request.form.get("regNumber")
        year = request.form.get("year")
        reason = request.form.get("reason")
        amount = request.form.get("amount")
        guarantors_raw = request.form.get("guarantors")
        payment_raw = request.form.get("payment")

        guarantors = None
        payment = None
        import json
        try:
            if guarantors_raw:
                guarantors = json.loads(guarantors_raw)
        except Exception:
            guarantors = None
        try:
            if payment_raw:
                payment = json.loads(payment_raw)
        except Exception:
            payment = None

        supporting_doc = None
        if "supportingDoc" in request.files:
            f = request.files["supportingDoc"]
            if f and f.filename:
                if storage_save_file:
                    path = storage_save_file(f, subfolder="appeals")
                else:
                    path = save_local_file(f, subfolder="appeals")
                # create uploaded file record
                uf = UploadedFile(student_id=student.id if student else None,
                                  filename=f.filename, path=path, file_type="appeal_doc", mime_type=f.mimetype, size=0)
                db.session.add(uf)
                db.session.flush()  # get id
                supporting_doc = uf.path

        appeal = Appeal(
            student_id=student.id if student else None,
            name=name,
            reg_number=reg_number,
            year=year,
            reason=reason,
            amount_requested=float(amount) if amount else None,
            supporting_doc=supporting_doc,
            guarantors_json=guarantors,
            payment_json=payment,
            status="pending"
        )
        db.session.add(appeal)
        db.session.commit()
        return jsonify({"success": True, "appeal": appeal.to_dict()}), 201
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to submit appeal."}), 500
