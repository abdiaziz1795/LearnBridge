# routes/student_routes/upload.py
from flask import Blueprint, request, current_app, jsonify
from extensions import db
from models.file import UploadedFile
from flask_jwt_extended import jwt_required, get_jwt_identity
import traceback
import os
from werkzeug.utils import secure_filename

upload_bp = Blueprint("upload_routes", __name__)

try:
    from services.storage_service import save_file as storage_save_file
except Exception:
    storage_save_file = None

def save_local_file(file, subfolder="uploads"):
    uploads_dir = current_app.config.get("UPLOADS_DIR", "uploads")
    folder = os.path.join(uploads_dir, subfolder)
    os.makedirs(folder, exist_ok=True)
    filename = secure_filename(file.filename)
    path = os.path.join(folder, filename)
    file.save(path)
    return path

@upload_bp.route("/upload/<int:student_id>", methods=["POST"])
@jwt_required()
def upload_student_file(student_id):
    """
    POST /api/student/upload/<studentId>
    form-data: file, type (optional)
    Returns: { fileUrl: path }
    """
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided."}), 400
        f = request.files["file"]
        file_type = request.form.get("type", request.args.get("type", "document"))

        if storage_save_file:
            path = storage_save_file(f, subfolder=file_type)
        else:
            path = save_local_file(f, subfolder=file_type)

        uploaded = UploadedFile(
            student_id=student_id,
            filename=f.filename,
            path=path,
            file_type=file_type,
            mime_type=f.mimetype or None,
            size=0
        )
        db.session.add(uploaded)
        db.session.commit()
        return jsonify({"fileUrl": uploaded.path, "file": uploaded.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "File upload failed."}), 500
