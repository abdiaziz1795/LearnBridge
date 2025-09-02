# models/payment.py
from datetime import datetime
from extensions import db


class PaymentDetails(db.Model):
    """
    Student preferred payment details. Also stores email verification status.
    """
    __tablename__ = "payment_details"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    bank_name = db.Column(db.String(200), nullable=True)
    account_name = db.Column(db.String(200), nullable=True)
    account_number = db.Column(db.String(100), nullable=True)
    branch = db.Column(db.String(120), nullable=True)

    email = db.Column(db.String(255), nullable=True)
    email_verified = db.Column(db.Boolean, default=False)

    payment_mode = db.Column(db.String(80), nullable=True)  # e.g., UPKEEP_AND_TUITION

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student = db.relationship("Student", back_populates="payment_details")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "bank_name": self.bank_name,
            "account_name": self.account_name,
            "account_number": self.account_number,
            "branch": self.branch,
            "email": self.email,
            "email_verified": self.email_verified,
            "payment_mode": self.payment_mode,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<PaymentDetails student={self.student_id} account={self.account_number}>"
