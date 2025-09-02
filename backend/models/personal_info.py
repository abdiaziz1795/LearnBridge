# models/personal_info.py
from datetime import datetime
from extensions import db


class PersonalInfo(db.Model):
    """
    Personal information fields as used in the frontend PersonalInfoForm.
    Stores passport and birth certificate file URLs (if uploaded).
    """
    __tablename__ = "personal_info"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    first_name = db.Column(db.String(120), nullable=False)
    middle_name = db.Column(db.String(120), nullable=True)
    last_name = db.Column(db.String(120), nullable=False)

    kcse_number = db.Column(db.String(60), nullable=True)
    waiting_card_number = db.Column(db.String(60), nullable=True)
    birth_certificate_number = db.Column(db.String(100), nullable=True)

    marital_status = db.Column(db.String(50), nullable=True)
    religion = db.Column(db.String(50), nullable=True)
    telephone = db.Column(db.String(30), nullable=True)

    disability_status = db.Column(db.String(10), nullable=True)  # Yes/No/Other
    terminal_illness = db.Column(db.String(10), nullable=True)   # Yes/No/Other
    gender = db.Column(db.String(20), nullable=True)

    passport_url = db.Column(db.String(512), nullable=True)
    birth_cert_url = db.Column(db.String(512), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="personal_info")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "first_name": self.first_name,
            "middle_name": self.middle_name,
            "last_name": self.last_name,
            "kcse_number": self.kcse_number,
            "waiting_card_number": self.waiting_card_number,
            "birth_certificate_number": self.birth_certificate_number,
            "marital_status": self.marital_status,
            "religion": self.religion,
            "telephone": self.telephone,
            "disability_status": self.disability_status,
            "terminal_illness": self.terminal_illness,
            "gender": self.gender,
            "passport_url": self.passport_url,
            "birth_cert_url": self.birth_cert_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<PersonalInfo student={self.student_id} name={self.first_name} {self.last_name}>"
