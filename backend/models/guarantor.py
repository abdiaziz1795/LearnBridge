# models/guarantor.py
from datetime import datetime
from extensions import db


class Guarantor(db.Model):
    """
    A guarantor entry for loan applications. Typically there are two per loan application.
    """
    __tablename__ = "guarantors"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    full_name = db.Column(db.String(200), nullable=False)
    id_number = db.Column(db.String(120), nullable=True)
    telephone = db.Column(db.String(50), nullable=True)
    occupation = db.Column(db.String(200), nullable=True)
    address = db.Column(db.Text, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="guarantors")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "full_name": self.full_name,
            "id_number": self.id_number,
            "telephone": self.telephone,
            "occupation": self.occupation,
            "address": self.address,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Guarantor {self.full_name} student={self.student_id}>"
