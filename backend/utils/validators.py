import re

def is_valid_email(email: str) -> bool:
    return re.match(r"[^@]+@[^@]+\.[^@]+", email) is not None

def is_valid_phone(phone: str) -> bool:
    return re.match(r"^\+?\d{7,15}$", phone) is not None

def is_valid_account_number(account_number: str) -> bool:
    return account_number.isdigit() and len(account_number) in [8, 10, 12]
