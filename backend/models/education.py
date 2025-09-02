# models/education.py
from datetime import datetime
from extensions import db

# store each education record as a separate row (PRIMARY / SECONDARY)
class Education(db.Model):
    __tablename__ = "education"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    level = db.Column(db.String(50), nullable=False)  # PRIMARY, SECONDARY, TERTIARY, etc.
    institution_name = db.Column(db.String(250), nullable=True)
    school_type = db.Column(db.String(120), nullable=True)
    exam_year = db.Column(db.Integer, nullable=True)
    index_number = db.Column(db.String(120), nullable=True)
    result_slip_url = db.Column(db.String(512), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="educations")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "level": self.level,
            "institution_name": self.institution_name,
            "school_type": self.school_type,
            "exam_year": self.exam_year,
            "index_number": self.index_number,
            "result_slip_url": self.result_slip_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Education {self.level} - {self.institution_name}>"
