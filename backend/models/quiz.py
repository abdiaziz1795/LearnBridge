# models/quiz.py
from datetime import datetime
from extensions import db


class QuizQuestion(db.Model):
    """
    Optional table to store quiz questions (if you want to store them in DB).
    Each question may include options as JSON and the index of the correct option (optional).
    """
    __tablename__ = "quiz_questions"

    id = db.Column(db.String(100), primary_key=True)  # allow custom ids e.g., 'q1'
    text = db.Column(db.Text, nullable=False)
    options = db.Column(db.JSON, nullable=False)  # list of strings
    correct_option_index = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "question": self.text,
            "options": self.options,
            "correct_option_index": self.correct_option_index,
        }

    def __repr__(self):
        return f"<QuizQuestion {self.id}>"


class QuizAttempt(db.Model):
    """
    Stores each student's quiz attempt (answers as JSON map, score, passed).
    """
    __tablename__ = "quiz_attempts"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=True, index=True)
    answers = db.Column(db.JSON, nullable=False)  # { question_id: selectedIndex }
    score = db.Column(db.Integer, nullable=True)
    total = db.Column(db.Integer, nullable=True)
    passed = db.Column(db.Boolean, nullable=True)
    started_at = db.Column(db.DateTime, nullable=True)
    submitted_at = db.Column(db.DateTime, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    student = db.relationship("Student", back_populates="quiz_attempts")

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "answers": self.answers,
            "score": self.score,
            "total": self.total,
            "passed": self.passed,
            "started_at": self.started_at.isoformat() if self.started_at else None,
            "submitted_at": self.submitted_at.isoformat() if self.submitted_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<QuizAttempt student={self.student_id} score={self.score}/{self.total}>"
