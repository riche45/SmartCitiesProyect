"""
Token Schemas

Schemas para JWT tokens de autenticación.
"""

from typing import Optional
from pydantic import BaseModel


class Token(BaseModel):
    """
    Schema de respuesta después del login.
    
    Contiene:
    - access_token: Token principal para autenticación (corta duración)
    - refresh_token: Token para renovar el access_token (larga duración)
    - token_type: Siempre "bearer" (estándar OAuth2)
    """
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """
    Payload decodificado del JWT.
    
    Estructura interna del token:
    - sub: Subject (identificador del usuario)
    - exp: Expiration time (timestamp UNIX)
    - type: Tipo de token ("access" o "refresh")
    """
    sub: Optional[str] = None
    exp: Optional[int] = None
    type: Optional[str] = None


class RefreshToken(BaseModel):
    """
    Schema para renovar el access_token.
    
    El frontend envía el refresh_token para obtener
    un nuevo access_token sin hacer login de nuevo.
    """
    refresh_token: str


class TokenData(BaseModel):
    """
    Datos extraídos de un token verificado.
    Uso interno para pasar info del usuario.
    """
    email: Optional[str] = None
    user_id: Optional[int] = None

