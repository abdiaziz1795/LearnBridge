# routes/quiz_routes.py
from flask import Blueprint, request, jsonify, current_app
from extensions import db
from models.quiz import QuizQuestion, QuizAttempt
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
import traceback

quiz_bp = Blueprint("quiz", __name__)

@quiz_bp.route("/financial-literacy", methods=["GET"])
@jwt_required(optional=True)
def get_quiz():
    """
    GET /api/student/quiz/financial-literacy
    Returns questions if present in DB or fallback questions (frontend also had fallback).
    """
    try:
        qs = QuizQuestion.query.all()
        if qs and len(qs) > 0:
            return jsonify({"questions": [q.to_dict() for q in qs]})
        # else return minimal structure empty; frontend will fallback
        return jsonify({"questions": []})
    except Exception:
        traceback.print_exc()
        return jsonify({"questions": []}), 500

@quiz_bp.route("/financial-literacy/progress", methods=["POST"])
@jwt_required(optional=True)
def save_progress():
    """
    POST /api/student/quiz/financial-literacy/progress
    Save in-progress answers (non-final).
    Body: { answers, startedAt }
    """
    try:
        data = request.get_json() or {}
        uid = get_jwt_identity()
        answers = data.get("answers", {})
        started_at = data.get("startedAt")
        qa = QuizAttempt(student_id=None, answers=answers, started_at=started_at)
        if uid:
            # find student id
            from models.student import Student
            st = Student.query.filter_by(user_id=uid).first()
            if st:
                qa.student_id = st.id
        db.session.add(qa)
        db.session.commit()
        return jsonify({"success": True, "id": qa.id})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save progress."}), 500

@quiz_bp.route("/financial-literacy/submit", methods=["POST"])
@jwt_required(optional=True)
def submit_quiz():
    """
    POST /api/student/quiz/financial-literacy/submit
    Body: { answers, score, total, submittedAt }
    Server will attempt to compute score if correct answers exist.
    """
    try:
        data = request.get_json() or {}
        answers = data.get("answers") or {}
        submitted_at = data.get("submittedAt") or datetime.utcnow().isoformat()
        uid = get_jwt_identity()
        # compute score if the DB has correct indices
        total = 0
        score = 0
        qmap = {q.id: q for q in QuizQuestion.query.all()}
        for qid, selected in answers.items():
            qobj = qmap.get(qid)
            if qobj and qobj.correct_option_index is not None:
                total += 1
                if int(selected) == int(qobj.correct_option_index):
                    score += 1
            else:
                # if no DB answer, still count toward total if the payload provides total
                pass

        # fallback total
        if total == 0:
            # use provided total if any
            total = int(data.get("total") or len(answers))

        passed = False
        PASS_THRESHOLD = current_app.config.get("QUIZ_PASS_THRESHOLD", 70)
        percent = round((score / max(total, 1)) * 100) if total > 0 else 0
        passed = percent >= PASS_THRESHOLD

        attempt = QuizAttempt(
            student_id=None,
            answers=answers,
            score=score,
            total=total,
            passed=passed,
            started_at=data.get("startedAt"),
            submitted_at=submitted_at
        )
        if uid:
            from models.student import Student
            st = Student.query.filter_by(user_id=uid).first()
            if st:
                attempt.student_id = st.id

        db.session.add(attempt)
        db.session.commit()

        # optionally compute next URL or server advice
        result = {"status": "ok", "score": score, "total": total, "passed": passed}
        if passed:
            result["next"] = "/loan-confirmation"
        else:
            result["next"] = "/dashboard"
        return jsonify(result)
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to submit quiz."}), 500
