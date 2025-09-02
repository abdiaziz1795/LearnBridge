# models/file.py
from datetime import datetime
from extensions import db


class UploadedFile(db.Model):
    """
    Tracks uploaded files (passport photos, birth certificates, result slips, appeal docs).
    The actual file storage can be local (uploads/) or an external bucket (S3) and 'path' holds the URL/path.
    """
    __tablename__ = "uploaded_files"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=True, index=True)
    filename = db.Column(db.String(512), nullable=False)
    path = db.Column(db.String(1024), nullable=False)  # URL or local path
    file_type = db.Column(db.String(120), nullable=True)  # passport, birth_cert, result_slip, appeal_doc, etc.
    mime_type = db.Column(db.String(120), nullable=True)
    size = db.Column(db.Integer, nullable=True)  # bytes
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="files")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "filename": self.filename,
            "path": self.path,
            "file_type": self.file_type,
            "mime_type": self.mime_type,
            "size": self.size,
            "uploaded_at": self.uploaded_at.isoformat() if self.uploaded_at else None,
        }

    def __repr__(self):
        return f"<UploadedFile {self.filename} ({self.file_type})>"
