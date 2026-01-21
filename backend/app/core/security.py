"""
Security Module

Este módulo contiene todas las funciones de seguridad:
- Hashear y verificar passwords (bcrypt)
- Crear y decodificar JWT tokens

IMPORTANTE: Nunca guardes passwords en texto plano.
Siempre usa hash con bcrypt o argon2.
"""

from datetime import datetime, timedelta
from typing import Any, Union
from jose import jwt, JWTError
from passlib.context import CryptContext
from app.core.config import settings

# ==========================================
# Password Hashing Configuration
# ==========================================

# CryptContext maneja el hashing de passwords
# - bcrypt es el algoritmo recomendado (lento a propósito para prevenir ataques)
# - deprecated="auto" permite migrar de algoritmos viejos automáticamente
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ==========================================
# Password Functions
# ==========================================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifica si un password en texto plano coincide con el hash.
    
    Args:
        plain_password: Password que ingresó el usuario
        hashed_password: Hash almacenado en la base de datos
        
    Returns:
        True si coinciden, False si no
        
    Ejemplo:
        >>> hashed = get_password_hash("mi_password_123")
        >>> verify_password("mi_password_123", hashed)
        True
        >>> verify_password("password_incorrecto", hashed)
        False
    """
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """
    Genera un hash bcrypt del password.
    
    Args:
        password: Password en texto plano
        
    Returns:
        Hash bcrypt del password
        
    Nota:
        Cada vez que llamas esta función con el mismo password,
        obtienes un hash diferente (por el salt aleatorio).
        Esto es normal y correcto.
        
    Ejemplo:
        >>> hash1 = get_password_hash("mi_password")
        >>> hash2 = get_password_hash("mi_password")
        >>> hash1 != hash2  # Diferentes por el salt
        True
        >>> verify_password("mi_password", hash1)
        True
    """
    return pwd_context.hash(password)


# ==========================================
# JWT Token Functions
# ==========================================

def create_access_token(
    subject: Union[str, Any], 
    expires_delta: timedelta = None
) -> str:
    """
    Crea un JWT access token.
    
    Args:
        subject: Identificador del usuario (generalmente user_id o email)
        expires_delta: Tiempo de expiración personalizado
        
    Returns:
        JWT token como string
        
    Estructura del JWT:
        Header: {"alg": "HS256", "typ": "JWT"}
        Payload: {"sub": "user@email.com", "exp": 1234567890}
        Signature: HMACSHA256(header + payload, SECRET_KEY)
        
    El token final es: base64(header).base64(payload).signature
    
    Ejemplo:
        >>> token = create_access_token("user@email.com")
        >>> # Resultado: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
    
    # Payload del JWT
    to_encode = {
        "exp": expire,  # Expiración
        "sub": str(subject),  # Subject (quién es el usuario)
        "type": "access"  # Tipo de token
    }
    
    # Firmar el token con nuestra SECRET_KEY
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    
    return encoded_jwt


def create_refresh_token(
    subject: Union[str, Any], 
    expires_delta: timedelta = None
) -> str:
    """
    Crea un JWT refresh token.
    
    El refresh token tiene vida más larga y se usa para
    obtener nuevos access tokens sin pedir login de nuevo.
    
    Args:
        subject: Identificador del usuario
        expires_delta: Tiempo de expiración personalizado
        
    Returns:
        JWT refresh token como string
        
    Flujo típico:
        1. Usuario hace login → recibe access_token + refresh_token
        2. access_token expira en 30 min
        3. Frontend usa refresh_token para obtener nuevo access_token
        4. refresh_token expira en 7 días → usuario debe hacer login de nuevo
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
    
    to_encode = {
        "exp": expire,
        "sub": str(subject),
        "type": "refresh"  # Diferente tipo para distinguirlo
    }
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    
    return encoded_jwt


def decode_token(token: str) -> dict:
    """
    Decodifica y verifica un JWT token.
    
    Args:
        token: JWT token string
        
    Returns:
        Payload del token si es válido
        
    Raises:
        JWTError: Si el token es inválido o expirado
        
    Verificaciones:
        1. Firma correcta (no fue modificado)
        2. No expirado
        3. Algoritmo correcto
    """
    payload = jwt.decode(
        token, 
        settings.SECRET_KEY, 
        algorithms=[settings.ALGORITHM]
    )
    return payload


def verify_token(token: str, token_type: str = "access") -> Union[str, None]:
    """
    Verifica un token y retorna el subject (user_id/email).
    
    Args:
        token: JWT token string
        token_type: "access" o "refresh"
        
    Returns:
        Subject del token si es válido, None si no
        
    Ejemplo:
        >>> token = create_access_token("user@email.com")
        >>> verify_token(token, "access")
        "user@email.com"
        >>> verify_token("token_invalido", "access")
        None
    """
    try:
        payload = decode_token(token)
        
        # Verificar tipo de token
        token_type_in_payload = payload.get("type")
        if token_type_in_payload != token_type:
            if settings.DEBUG:
                print(f"[verify_token] Token type mismatch: expected '{token_type}', got '{token_type_in_payload}'")
            return None
            
        # Obtener el subject (identificador del usuario)
        subject: str = payload.get("sub")
        if subject is None:
            if settings.DEBUG:
                print(f"[verify_token] No subject found in token payload")
            return None
            
        if settings.DEBUG:
            print(f"[verify_token] Token verified successfully: subject={subject}, type={token_type_in_payload}")
            
        return subject
        
    except JWTError as e:
        if settings.DEBUG:
            print(f"[verify_token] JWTError: {str(e)}")
        return None
    except Exception as e:
        if settings.DEBUG:
            print(f"[verify_token] Unexpected error: {str(e)}")
        return None

