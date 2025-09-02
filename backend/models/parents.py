# models/parents.py
from datetime import datetime
from extensions import db


class Parents(db.Model):
    """
    Parents information record. Contains mother and father fields.
    """
    __tablename__ = "parents"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    marital_status = db.Column(db.String(80), nullable=True)

    # Father fields
    father_full_name = db.Column(db.String(200), nullable=True)
    father_id_number = db.Column(db.String(100), nullable=True)
    father_pin = db.Column(db.String(100), nullable=True)
    father_telephone = db.Column(db.String(50), nullable=True)
    father_employer = db.Column(db.String(200), nullable=True)
    father_occupation = db.Column(db.String(200), nullable=True)
    father_address = db.Column(db.Text, nullable=True)

    # Mother fields
    mother_full_name = db.Column(db.String(200), nullable=True)
    mother_id_number = db.Column(db.String(100), nullable=True)
    mother_pin = db.Column(db.String(100), nullable=True)
    mother_telephone = db.Column(db.String(50), nullable=True)
    mother_employer = db.Column(db.String(200), nullable=True)
    mother_occupation = db.Column(db.String(200), nullable=True)
    mother_address = db.Column(db.Text, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="parents")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "marital_status": self.marital_status,
            "father": {
                "full_name": self.father_full_name,
                "id_number": self.father_id_number,
                "pin": self.father_pin,
                "telephone": self.father_telephone,
                "employer": self.father_employer,
                "occupation": self.father_occupation,
                "address": self.father_address,
            },
            "mother": {
                "full_name": self.mother_full_name,
                "id_number": self.mother_id_number,
                "pin": self.mother_pin,
                "telephone": self.mother_telephone,
                "employer": self.mother_employer,
                "occupation": self.mother_occupation,
                "address": self.mother_address,
            },
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Parents student={self.student_id} status={self.marital_status}>"
