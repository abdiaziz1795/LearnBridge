# models/appeal.py
from datetime import datetime
from extensions import db
import json


class Appeal(db.Model):
    """
    Student funds appeal submitted from FundsAppeal front-end.
    Stores submitted details and path to supporting doc (if uploaded).
    """
    __tablename__ = "appeals"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=True, index=True)  # may be null for guest appeals
    name = db.Column(db.String(200), nullable=False)
    reg_number = db.Column(db.String(120), nullable=True)
    year = db.Column(db.String(50), nullable=True)
    reason = db.Column(db.Text, nullable=False)
    amount_requested = db.Column(db.Float, nullable=True)
    supporting_doc = db.Column(db.String(512), nullable=True)  # path / URL to uploaded file

    # guarantors stored as JSON (array of objects). Alternatively normalized to Guarantor table.
    guarantors_json = db.Column(db.JSON, nullable=True)
    payment_json = db.Column(db.JSON, nullable=True)

    status = db.Column(db.String(50), default="pending")  # pending, reviewed, approved, rejected
    response = db.Column(db.Text, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = db.relationship("Student", back_populates="appeals")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "name": self.name,
            "reg_number": self.reg_number,
            "year": self.year,
            "reason": self.reason,
            "amount_requested": self.amount_requested,
            "supporting_doc": self.supporting_doc,
            "guarantors": self.guarantors_json or [],
            "payment": self.payment_json or {},
            "status": self.status,
            "response": self.response,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<Appeal {self.id} student={self.student_id} status={self.status}>"
