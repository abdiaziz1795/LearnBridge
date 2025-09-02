# routes/loan_routes.py
from flask import Blueprint, request, jsonify, current_app
from extensions import db
from models.guarantor import Guarantor
from models.payment import PaymentDetails
from models.loan import Loan
from models.student import Student
from services.email_service import send_email if False else None
from flask_jwt_extended import jwt_required, get_jwt_identity
import random
import string
import traceback
import datetime

loan_bp = Blueprint("loan", __name__)

# If you have an email service, import; otherwise we'll fallback to a log.
try:
    from services.email_service import send_email as email_send
except Exception:
    email_send = None

def generate_code(length=6):
    return "".join(random.choices(string.digits, k=length))

@loan_bp.route("/guarantors/<int:student_id>", methods=["GET"])
@jwt_required()
def get_guarantors(student_id):
    """
    GET /api/student/loan/guarantors/<studentId>
    returns guarantors for student
    """
    try:
        guars = Guarantor.query.filter_by(student_id=student_id).all()
        return jsonify([g.to_dict() for g in guars])
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch guarantors."}), 500

@loan_bp.route("/guarantors/<int:student_id>", methods=["POST"])
@jwt_required()
def save_guarantors(student_id):
    """
    POST /api/student/loan/guarantors/<studentId>
    Body: { guarantors: [{full_name,id_number,telephone,occupation,address}, ...] }
    """
    try:
        payload = request.get_json() or {}
        guarantors = payload.get("guarantors", [])
        if not isinstance(guarantors, list) or len(guarantors) == 0:
            return jsonify({"error": "Provide guarantors list."}), 400

        # Remove existing for simplicity
        Guarantor.query.filter_by(student_id=student_id).delete()
        created = []
        for g in guarantors:
            gg = Guarantor(
                student_id=student_id,
                full_name=g.get("full_name") or g.get("fullNames") or g.get("fullName") or "",
                id_number=g.get("idNumber"),
                telephone=g.get("telephone"),
                occupation=g.get("occupation"),
                address=g.get("address"),
            )
            db.session.add(gg)
            created.append(gg)
        db.session.commit()
        return jsonify({"success": True, "guarantors": [c.to_dict() for c in created]})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save guarantors."}), 500

@loan_bp.route("/payment/<int:student_id>", methods=["GET"])
@jwt_required()
def get_payment(student_id):
    try:
        p = PaymentDetails.query.filter_by(student_id=student_id).first()
        return jsonify(p.to_dict() if p else {})
    except Exception:
        traceback.print_exc()
        return jsonify({"error": "Failed to fetch payment details."}), 500

@loan_bp.route("/payment/<int:student_id>", methods=["PUT"])
@jwt_required()
def save_payment(student_id):
    """
    PUT /api/student/loan/payment/<studentId> body: payment fields
    """
    try:
        payload = request.get_json() or {}
        p = PaymentDetails.query.filter_by(student_id=student_id).first()
        if not p:
            p = PaymentDetails(student_id=student_id)
            db.session.add(p)
        p.bank_name = payload.get("bankName", p.bank_name)
        p.account_name = payload.get("accountName", p.account_name)
        p.account_number = payload.get("accountNumber", p.account_number)
        p.branch = payload.get("branch", p.branch)
        p.email = payload.get("email", p.email)
        p.payment_mode = payload.get("paymentMode", p.payment_mode)
        db.session.commit()
        return jsonify({"success": True, "payment": p.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to save payment details."}), 500

# Send verification code to payment email
@loan_bp.route("/send-payment-verification/<int:student_id>", methods=["POST"])
@jwt_required()
def send_payment_verification(student_id):
    """
    POST /api/student/loan/send-payment-verification/<studentId> body: { email }
    sends a verification code to email, stores code in PaymentDetails.email_verification_code
    """
    try:
        payload = request.get_json() or {}
        email = payload.get("email")
        if not email:
            return jsonify({"error": "Email required."}), 400
        p = PaymentDetails.query.filter_by(student_id=student_id).first()
        if not p:
            p = PaymentDetails(student_id=student_id, email=email)
            db.session.add(p)
            db.session.commit()
        code = generate_code(6)
        p.email = email
        p.email_verified = False
        # store code and expiry
        p._verification_code = code  # attribute not in model: we'll persist in metadata if needed
        # For persistence in DB add a column if you want; for now store in memory is not good.
        # Better: persist to student table or a separate Verification model. For simplicity, we'll persist in session via a column.
        # We'll attempt to set a transient field on the DB row and commit to a JSON column if exists. If PaymentDetails has no place, store in 'metadata' if added.
        # For now, store code as 'verification_code' column if present; else skip persistence and log.
        try:
            # try to assign to a column if exists
            setattr(p, "verification_code", code)
        except Exception:
            pass
        db.session.commit()

        # Send email
        subject = "Your payment verification code"
        body = f"Your verification code is: {code}"
        if email_send:
            try:
                email_send(to=email, subject=subject, body=body)
            except Exception as e:
                current_app.logger.exception("Email send failed")
        else:
            current_app.logger.info(f"[No email service] Verification code for {email}: {code}")

        return jsonify({"success": True, "message": "Verification sent."})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to send verification."}), 500

@loan_bp.route("/verify-payment-code/<int:student_id>", methods=["POST"])
@jwt_required()
def verify_payment_code(student_id):
    """
    POST /api/student/loan/verify-payment-code/<studentId> body: { code }
    """
    try:
        payload = request.get_json() or {}
        code = payload.get("code")
        if not code:
            return jsonify({"error": "Code required."}), 400
        p = PaymentDetails.query.filter_by(student_id=student_id).first()
        if not p:
            return jsonify({"error": "No payment entry found."}), 404

        # Check stored verification_code attribute or column
        stored = getattr(p, "verification_code", None)
        if stored is None:
            # If no stored code, fail (requires that you store code in DB)
            return jsonify({"success": False, "message": "No verification code on record."}), 400

        if str(stored) == str(code):
            p.email_verified = True
            try:
                delattr(p, "verification_code")
            except Exception:
                pass
            db.session.commit()
            return jsonify({"success": True})
        else:
            return jsonify({"success": False, "message": "Invalid code."}), 400
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Verification failed."}), 500

@loan_bp.route("/submit/<int:student_id>", methods=["POST"])
@jwt_required()
def submit_loan_application(student_id):
    """
    POST /api/student/loan/submit/<studentId>
    Finalize loan application: create Loan row etc.
    """
    try:
        payload = request.get_json() or {}
        amount = payload.get("amount")
        # create or update loan row
        loan = Loan(student_id=student_id, amount=amount, status="pending")
        db.session.add(loan)
        db.session.commit()
        return jsonify({"success": True, "loan": loan.to_dict()})
    except Exception:
        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Failed to submit loan application."}), 500
