# models/institution.py
from datetime import datetime
from extensions import db


class Institution(db.Model):
    """
    Institution / current enrollment info for the student.
    """
    __tablename__ = "institution"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    level = db.Column(db.String(50), nullable=True)  # e.g., DEGREE, DIPLOMA
    institution_name = db.Column(db.String(250), nullable=True)
    course = db.Column(db.String(250), nullable=True)
    admission_number = db.Column(db.String(120), nullable=True)
    admission_year = db.Column(db.Integer, nullable=True)
    institution_type = db.Column(db.String(120), nullable=True)  # UNIVERSITY, COLLEGE etc.
    campus = db.Column(db.String(200), nullable=True)
    mode_of_study = db.Column(db.String(50), nullable=True)  # REGULAR/PART_TIME/ONLINE
    academic_year = db.Column(db.String(50), nullable=True)
    semester = db.Column(db.String(50), nullable=True)
    expected_completion = db.Column(db.String(50), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="institution")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "level": self.level,
            "institution_name": self.institution_name,
            "course": self.course,
            "admission_number": self.admission_number,
            "admission_year": self.admission_year,
            "institution_type": self.institution_type,
            "campus": self.campus,
            "mode_of_study": self.mode_of_study,
            "academic_year": self.academic_year,
            "semester": self.semester,
            "expected_completion": self.expected_completion,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Institution student={self.student_id} institution={self.institution_name}>"
