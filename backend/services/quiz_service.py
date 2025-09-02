from models.quiz import Quiz, QuizAttempt, db
from datetime import datetime

def get_quiz(quiz_id: int):
    return Quiz.query.get(quiz_id)

def submit_quiz(student_id: int, quiz_id: int, answers: dict):
    """Save quiz attempt and calculate score."""
    quiz = Quiz.query.get(quiz_id)
    if not quiz:
        return None

    score = 0
    for q_id, user_answer in answers.items():
        question = next((q for q in quiz.questions if q['id'] == q_id), None)
        if question and question['correct'] == user_answer:
            score += 1

    attempt = QuizAttempt(
        student_id=student_id,
        quiz_id=quiz_id,
        score=score,
        submitted_at=datetime.utcnow()
    )
    db.session.add(attempt)
    db.session.commit()
    return attempt
