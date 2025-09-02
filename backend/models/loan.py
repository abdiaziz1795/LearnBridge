# models/loan.py
from datetime import datetime
from extensions import db


class Loan(db.Model):
    """
    Loan application metadata and status.
    """
    __tablename__ = "loans"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    amount = db.Column(db.Float, nullable=True)
    status = db.Column(db.String(50), default="pending", nullable=False)  # pending, approved, rejected
    reference = db.Column(db.String(200), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    disbursement_date = db.Column(db.Date, nullable=True)

    student = db.relationship("Student", back_populates="loans")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "amount": self.amount,
            "status": self.status,
            "reference": self.reference,
            "disbursement_date": self.disbursement_date.isoformat() if self.disbursement_date else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<Loan student={self.student_id} amount={self.amount} status={self.status}>"
