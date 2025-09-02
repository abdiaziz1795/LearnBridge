# models/student.py
from datetime import datetime
from extensions import db


class Student(db.Model):
    """
    Student record containing profile meta. The heavier profile pieces (personal info,
    residence, education, institution, parents, loan, payment, etc.) are in dedicated tables.
    """
    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, unique=True)
    reg_number = db.Column(db.String(120), unique=True, nullable=True, index=True)
    phone = db.Column(db.String(30), nullable=True)
    dob = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    user = db.relationship("User", back_populates="student")
    personal_info = db.relationship("PersonalInfo", back_populates="student", uselist=False, cascade="all, delete-orphan")
    residence = db.relationship("Residence", back_populates="student", uselist=False, cascade="all, delete-orphan")
    educations = db.relationship("Education", back_populates="student", cascade="all, delete-orphan")
    institution = db.relationship("Institution", back_populates="student", uselist=False, cascade="all, delete-orphan")
    parents = db.relationship("Parents", back_populates="student", uselist=False, cascade="all, delete-orphan")
    guarantors = db.relationship("Guarantor", back_populates="student", cascade="all, delete-orphan")
    payment_details = db.relationship("PaymentDetails", back_populates="student", uselist=False, cascade="all, delete-orphan")
    loans = db.relationship("Loan", back_populates="student", cascade="all, delete-orphan")
    appeals = db.relationship("Appeal", back_populates="student", cascade="all, delete-orphan")
    disbursements = db.relationship("Disbursement", back_populates="student", cascade="all, delete-orphan")
    files = db.relationship("UploadedFile", back_populates="student", cascade="all, delete-orphan")
    quiz_attempts = db.relationship("QuizAttempt", back_populates="student", cascade="all, delete-orphan")

    def to_dict(self, include_user=False):
        d = {
            "id": self.id,
            "reg_number": self.reg_number,
            "phone": self.phone,
            "dob": self.dob.isoformat() if self.dob else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_user and self.user:
            d["user"] = self.user.to_dict(include_email=True)
        return d

    def __repr__(self):
        return f"<Student {self.id} ({self.reg_number})>"
