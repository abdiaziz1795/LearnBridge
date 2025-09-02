# models/disbursement.py
from datetime import datetime
from extensions import db


class Disbursement(db.Model):
    """
    Records actual disbursements/payments to students.
    """
    __tablename__ = "disbursements"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    date = db.Column(db.DateTime, nullable=False)
    amount = db.Column(db.Float, nullable=False)
    method = db.Column(db.String(120), nullable=True)  # Bank Transfer, Mobile Money, Cheque, etc.
    status = db.Column(db.String(80), nullable=True)  # Completed, Failed, Pending
    reference = db.Column(db.String(200), nullable=True)
    metadata = db.Column(db.JSON, nullable=True)  # optional raw response/metadata from payment provider

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="disbursements")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "date": self.date.isoformat() if self.date else None,
            "amount": self.amount,
            "method": self.method,
            "status": self.status,
            "reference": self.reference,
            "metadata": self.metadata,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Disbursement student={self.student_id} amount={self.amount} status={self.status}>"
