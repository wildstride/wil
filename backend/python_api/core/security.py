# -------------------------------------------------------
# 🔒 Wildstride Security & JWT Utilities
# -------------------------------------------------------

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta, timezone
import jwt
from jwt import PyJWTError, ExpiredSignatureError
from core.config import settings
from core.logger import logger

security = HTTPBearer(auto_error=True)

# Default algorithm and expiry fallbacks
JWT_ALGORITHM = getattr(settings, "JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = getattr(settings, "ACCESS_TOKEN_EXPIRE_MINUTES", 60 * 24 * 7)  # 7 days
REFRESH_TOKEN_EXPIRE_DAYS = getattr(settings, "REFRESH_TOKEN_EXPIRE_DAYS", 30)


def verify_jwt(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    Middleware dependency for protected endpoints.
    Validates JWT access tokens and returns decoded payload.
    """
    token = credentials.credentials
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={"verify_exp": True}
        )

        exp = payload.get("exp")
        if exp and datetime.fromtimestamp(exp, tz=timezone.utc) < datetime.now(timezone.utc):
            logger.warning("⚠️ JWT token expired")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Access token has expired. Please log in again."
            )

        user_id = payload.get("user_id") or payload.get("userId") or payload.get("sub") or payload.get("id")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: user identity missing."
            )

        return {
            "user_id": user_id,
            "firebase_uid": payload.get("firebaseUid"),
            "roles": payload.get("roles", ["user"]),
            "issued_at": payload.get("iat"),
            "expires_at": payload.get("exp"),
        }

    except ExpiredSignatureError:
        logger.warning("⚠️ Token expired during verification")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Access token expired. Please refresh your session."
        )
    except PyJWTError as e:
        logger.error(f"❌ JWT verification failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or malformed JWT token."
        )


def create_access_token(data: dict, expires_delta: int = ACCESS_TOKEN_EXPIRE_MINUTES):
    """
    Creates a signed JWT access token.
    """
    expire = datetime.now(timezone.utc) + timedelta(minutes=expires_delta)
    to_encode = {
        **data,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "access"
    }

    token = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=JWT_ALGORITHM)
    logger.info(f"✅ Access token created for user {data.get('userId', 'unknown')}")
    return token


def create_refresh_token(data: dict, expires_days: int = REFRESH_TOKEN_EXPIRE_DAYS):
    """
    Creates a long-lived refresh token.
    """
    expire = datetime.now(timezone.utc) + timedelta(days=expires_days)
    to_encode = {
        **data,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "refresh"
    }

    token = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=JWT_ALGORITHM)
    logger.info(f"✅ Refresh token created for user {data.get('userId', 'unknown')}")
    return token
