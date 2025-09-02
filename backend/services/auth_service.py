from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
from config import Config

def hash_password(password: str) -> str:
    """Hash a plaintext password."""
    return generate_password_hash(password)

def verify_password(password: str, hashed: str) -> bool:
    """Verify a plaintext password against a hashed password."""
    return check_password_hash(hashed, password)

def create_access_token(identity: dict, expires_in: int = 3600) -> str:
    """Generate a JWT access token."""
    payload = {
        "identity": identity,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(seconds=expires_in)
    }
    return jwt.encode(payload, Config.JWT_SECRET, algorithm="HS256")

def decode_access_token(token: str) -> dict:
    """Decode a JWT access token."""
    try:
        return jwt.decode(token, Config.JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None
