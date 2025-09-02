from flask_mail import Message
from extensions import mail

def send_email(subject: str, recipients: list, body: str, sender=None):
    """Send a plain text email."""
    msg = Message(subject=subject,
                  sender=sender or "no-reply@learn-bridge.org",
                  recipients=recipients,
                  body=body)
    mail.send(msg)
    return True
