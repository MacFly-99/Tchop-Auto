from slowapi import Limiter
from slowapi.util import get_remote_address
from jose import jwt, JWTError
from fastapi import Request

from app.core.config import settings


def user_or_ip_key(request: Request) -> str:
    """
    Clé de rate limiting :
    - Si l'utilisateur est authentifié (JWT valide), on limite par user_id
    - Sinon, on limite par IP
    """
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[7:]
        try:
            payload = jwt.decode(
                token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
            )
            sub = payload.get("sub")
            if sub is not None:
                return f"user:{sub}"
        except JWTError:
            pass
    return get_remote_address(request)


limiter = Limiter(key_func=user_or_ip_key)