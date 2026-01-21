"""
API Dependencies

Dependencias reutilizables para los endpoints.

En FastAPI, las dependencias son funciones que:
1. Se ejecutan ANTES del endpoint
2. Pueden inyectar datos (DB session, usuario actual, etc.)
3. Pueden validar y rechazar requests

Uso típico:
    @router.get("/protected")
    def protected_route(current_user: User = Depends(get_current_user)):
        return {"message": f"Hola {current_user.email}"}
"""

from typing import Generator, Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.core.config import settings
from app.core.security import verify_token
from app.models.user import User
from app.crud.user import get_user_by_email


# ==========================================
# OAuth2 Configuration
# ==========================================

# OAuth2PasswordBearer extrae el token del header "Authorization: Bearer <token>"
# tokenUrl es la ruta donde se hace login (para documentación Swagger)
# auto_error=False permite que OPTIONS requests pasen sin token (CORS preflight)
oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/auth/login",
    auto_error=False  # No lanzar error automáticamente si no hay token
)


# ==========================================
# Database Dependency
# ==========================================

def get_db() -> Generator:
    """
    Dependencia que provee una sesión de base de datos.
    
    Uso:
        @router.get("/users")
        def get_users(db: Session = Depends(get_db)):
            return db.query(User).all()
    
    El 'yield' asegura que la sesión se cierre después
    de cada request, incluso si hay errores.
    
    Patrón "Context Manager":
        try:
            db = SessionLocal()
            yield db  # El endpoint se ejecuta aquí
        finally:
            db.close()  # Siempre se ejecuta
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==========================================
# Authentication Dependencies
# ==========================================

def get_current_user(
    db: Session = Depends(get_db),
    token: Optional[str] = Depends(oauth2_scheme)
) -> User:
    """
    Obtiene el usuario actual desde el JWT token.
    
    Esta es LA dependencia principal de autenticación.
    Se usa en cualquier endpoint que requiera login.
    
    Proceso:
    1. OAuth2PasswordBearer extrae token del header
    2. Verificamos el token (firma + expiración)
    3. Extraemos el email del payload
    4. Buscamos el usuario en DB
    5. Verificamos que esté activo
    6. Retornamos el usuario
    
    Si algo falla → 401 Unauthorized
    
    Uso:
        @router.get("/me")
        def get_me(current_user: User = Depends(get_current_user)):
            return current_user
    """
    from app.core.config import settings
    
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudieron validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Si no hay token, lanzar excepción
    if not token:
        if settings.DEBUG:
            print(f"[Auth] No token provided")
        raise credentials_exception
    
    # Debug: verificar que el token se recibió
    if settings.DEBUG:
        print(f"[Auth] Received token: {token[:50]}... (length: {len(token)})")
    
    # Verificar token
    try:
        email = verify_token(token, token_type="access")
        if email is None:
            # Log para debugging (solo en desarrollo)
            if settings.DEBUG:
                print(f"[Auth] Token verification failed: token={token[:50] if token else 'None'}...")
            raise credentials_exception
        if settings.DEBUG:
            print(f"[Auth] Token verified successfully for email: {email}")
    except JWTError as e:
        # Log para debugging (solo en desarrollo)
        if settings.DEBUG:
            print(f"[Auth] JWT Error: {str(e)}")
        raise credentials_exception
    except Exception as e:
        # Log para debugging (solo en desarrollo)
        if settings.DEBUG:
            print(f"[Auth] Token verification error: {str(e)}")
        raise credentials_exception
    
    # Buscar usuario
    user = get_user_by_email(db, email=email)
    if user is None:
        if settings.DEBUG:
            print(f"[Auth] User not found for email: {email}")
        raise credentials_exception
    
    return user


def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    """
    Verifica que el usuario actual esté activo.
    
    Añade una capa extra de verificación.
    Útil para bloquear usuarios desactivados.
    
    Uso:
        @router.get("/dashboard")
        def dashboard(user: User = Depends(get_current_active_user)):
            return {"message": "Bienvenido"}
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo"
        )
    return current_user


def get_current_verified_user(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Verifica que el usuario haya verificado su email.
    
    Útil para funcionalidades que requieren email verificado
    (ej: publicar propiedades, contactar vendedores).
    """
    if not current_user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email no verificado"
        )
    return current_user


# ==========================================
# Role-based Dependencies
# ==========================================

def get_current_agent(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Verifica que el usuario sea un agente inmobiliario.
    
    Uso:
        @router.post("/properties")
        def create_property(
            property_in: PropertyCreate,
            agent: User = Depends(get_current_agent)
        ):
            # Solo agentes pueden crear propiedades
            ...
    """
    if current_user.role not in ["agent", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo agentes pueden realizar esta acción"
        )
    return current_user


def get_current_admin(
    current_user: User = Depends(get_current_active_user)
) -> User:
    """
    Verifica que el usuario sea administrador.
    
    Uso:
        @router.delete("/users/{user_id}")
        def delete_user(
            user_id: int,
            admin: User = Depends(get_current_admin)
        ):
            # Solo admins pueden eliminar usuarios
            ...
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo administradores pueden realizar esta acción"
        )
    return current_user


# ==========================================
# Optional Authentication
# ==========================================

def get_optional_current_user(
    db: Session = Depends(get_db),
    token: str = Depends(OAuth2PasswordBearer(
        tokenUrl=f"{settings.API_V1_STR}/auth/login",
        auto_error=False  # No lanzar error si no hay token
    ))
) -> Optional[User]:
    """
    Obtiene el usuario actual si hay token, None si no.
    
    Útil para endpoints que funcionan diferente según
    si el usuario está logueado o no.
    
    Ejemplo: Lista de propiedades
    - Sin login: Muestra propiedades públicas
    - Con login: Muestra también si están en favoritos
    
    Uso:
        @router.get("/properties")
        def list_properties(
            current_user: Optional[User] = Depends(get_optional_current_user)
        ):
            if current_user:
                # Incluir info de favoritos
                ...
            else:
                # Solo datos públicos
                ...
    """
    if not token:
        return None
    
    email = verify_token(token, token_type="access")
    if email is None:
        return None
    
    user = get_user_by_email(db, email=email)
    return user

