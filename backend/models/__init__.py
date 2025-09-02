# models/__init__.py
# Central import for models. Import db from extensions to avoid circular imports.

from extensions import db

# import model classes so they are registered with SQLAlchemy when package is imported
from .user import User
from .student import Student
from .personal_info import PersonalInfo
from .residence import Residence
from .education import Education
from .institution import Institution
from .parents import Parents
from .guarantor import Guarantor
from .payment import PaymentDetails
from .loan import Loan
from .appeal import Appeal
from .disbursement import Disbursement
from .quiz import QuizQuestion, QuizAttempt
from .file import UploadedFile

__all__ = [
    "db",
    "User",
    "Student",
    "PersonalInfo",
    "Residence",
    "Education",
    "Institution",
    "Parents",
    "Guarantor",
    "PaymentDetails",
    "Loan",
    "Appeal",
    "Disbursement",
    "QuizQuestion",
    "QuizAttempt",
    "UploadedFile",
]
