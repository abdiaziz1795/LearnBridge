# models/residence.py
from datetime import datetime
from extensions import db


class Residence(db.Model):
    """
    Residence / address details (used by ResidenceForm).
    """
    __tablename__ = "residence"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False, index=True)

    county = db.Column(db.String(120), nullable=True)
    constituency = db.Column(db.String(120), nullable=True)
    division = db.Column(db.String(120), nullable=True)
    location = db.Column(db.String(120), nullable=True)
    ward = db.Column(db.String(120), nullable=True)
    sub_location = db.Column(db.String(120), nullable=True)
    village = db.Column(db.String(120), nullable=True)
    nearest_primary_school = db.Column(db.String(200), nullable=True)
    house_number = db.Column(db.String(50), nullable=True)
    nearest_street = db.Column(db.String(200), nullable=True)
    postal_code = db.Column(db.String(50), nullable=True)
    town = db.Column(db.String(120), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="residence")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "county": self.county,
            "constituency": self.constituency,
            "division": self.division,
            "location": self.location,
            "ward": self.ward,
            "sub_location": self.sub_location,
            "village": self.village,
            "nearest_primary_school": self.nearest_primary_school,
            "house_number": self.house_number,
            "nearest_street": self.nearest_street,
            "postal_code": self.postal_code,
            "town": self.town,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<Residence student={self.student_id} county={self.county}>"
