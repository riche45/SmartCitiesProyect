"""
Authentication Endpoints

Endpoints para registro, login y gestión de tokens.

Endpoints:
- POST /auth/register  → Registrar nuevo usuario
- POST /auth/login     → Iniciar sesión (obtener tokens)
- POST /auth/refresh   → Renovar access token
- POST /auth/logout    → Cerrar sesión (invalidar token)
"""

from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_user
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    verify_token,
)
from app.crud.user import (
    authenticate_user,
    create_user,
    get_user_by_email,
    update_last_login,
)
from app.crud.valuation import associate_valuations_to_user
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse, UserRegisterResponse
from app.schemas.token import Token, RefreshToken


# Crear router para estos endpoints
router = APIRouter()


# ==========================================
# Register
# ==========================================

@router.post(
    "/register",
    response_model=UserRegisterResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar nuevo usuario",
    responses={
        201: {"description": "Usuario creado exitosamente"},
        400: {"description": "Email ya registrado"},
    }
)
def register(
    user_in: UserCreate,
    db: Session = Depends(get_db)
):
    """
    Registra un nuevo usuario en el sistema.
    
    **Proceso:**
    1. Verifica que el email no exista
    2. Hashea el password con bcrypt
    3. Crea el usuario en la base de datos
    4. Asocia valoraciones previas con el mismo email
    5. Retorna el usuario creado (sin password) + número de valoraciones encontradas
    
    **Validaciones automáticas (Pydantic):**
    - Email formato válido
    - Password mínimo 8 caracteres
    - Password debe tener letra y número
    
    **Ejemplo request:**
    ```json
    {
        "email": "usuario@email.com",
        "password": "MiPassword123",
        "full_name": "Juan García"
    }
    ```
    
    **Ejemplo response:**
    ```json
    {
        "id": 4,
        "email": "usuario@email.com",
        "full_name": "Juan García",
        "role": "buyer",
        "is_active": true,
        "is_verified": false,
        "created_at": "2025-12-10T16:00:00Z",
        "valuations_found": 2
    }
    ```
    """
    # Verificar que el email no existe
    existing_user = get_user_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un usuario con este email"
        )
    
    # Crear usuario
    user = create_user(db, user_in)
    
    # 🎯 AUTO-MATCH: Asociar valoraciones previas con el mismo email
    # Esto convierte leads en usuarios registrados automáticamente
    valuations_count = associate_valuations_to_user(
        db=db,
        email=user_in.email,
        user_id=user.id
    )
    
    if valuations_count > 0:
        print(f"✅ Auto-match: {valuations_count} valoración(es) asociada(s) al usuario {user.email}")
    
    # Crear respuesta con el conteo de valoraciones
    user_dict = {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "phone": user.phone,
        "avatar_url": user.avatar_url,
        "bio": user.bio,
        "company_name": user.company_name,
        "license_number": user.license_number,
        "is_active": user.is_active,
        "is_verified": user.is_verified,
        "role": user.role,
        "created_at": user.created_at,
        "last_login": user.last_login,
        "valuations_found": valuations_count
    }
    
    return user_dict


# ==========================================
# Login
# ==========================================

@router.post(
    "/login",
    response_model=Token,
    summary="Iniciar sesión",
    responses={
        200: {"description": "Login exitoso, tokens retornados"},
        401: {"description": "Credenciales incorrectas"},
    }
)
def login(
    db: Session = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    """
    Inicia sesión y retorna tokens JWT.
    
    **Proceso:**
    1. Verifica email y password
    2. Genera access_token (30 min)
    3. Genera refresh_token (7 días)
    4. Actualiza last_login del usuario
    5. Retorna ambos tokens
    
    **Formato de request (form-data):**
    - username: email del usuario
    - password: password del usuario
    
    **Nota:** OAuth2PasswordRequestForm usa "username" por estándar,
    pero nosotros usamos el email como username.
    
    **Response:**
    ```json
    {
        "access_token": "eyJhbGciOiJIUzI1NiIs...",
        "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
        "token_type": "bearer"
    }
    ```
    
    **Uso del token en frontend:**
    ```javascript
    // Guardar tokens
    localStorage.setItem('access_token', response.access_token);
    
    // Usar en requests
    fetch('/api/v1/users/me', {
        headers: {
            'Authorization': `Bearer ${access_token}`
        }
    });
    ```
    """
    # Autenticar usuario
    user = authenticate_user(db, email=form_data.username, password=form_data.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o password incorrectos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verificar que el usuario esté activo
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo"
        )
    
    # Crear tokens
    access_token = create_access_token(subject=user.email)
    refresh_token = create_refresh_token(subject=user.email)
    
    # Actualizar último login
    update_last_login(db, user)
    
    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer"
    )


# ==========================================
# Refresh Token
# ==========================================

@router.post(
    "/refresh",
    response_model=Token,
    summary="Renovar access token",
    responses={
        200: {"description": "Nuevos tokens generados"},
        401: {"description": "Refresh token inválido o expirado"},
    }
)
def refresh_token(
    token_in: RefreshToken,
    db: Session = Depends(get_db)
):
    """
    Renueva el access token usando el refresh token.
    
    **¿Por qué es necesario?**
    - access_token expira rápido (30 min) por seguridad
    - refresh_token dura más (7 días) para comodidad
    - El frontend puede renovar sin pedir login de nuevo
    
    **Flujo típico:**
    1. Frontend detecta que access_token está por expirar
    2. Envía refresh_token a este endpoint
    3. Recibe nuevos tokens
    4. Continúa trabajando sin interrupciones
    
    **Request:**
    ```json
    {
        "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
    }
    ```
    """
    # Verificar refresh token
    email = verify_token(token_in.refresh_token, token_type="refresh")
    
    if email is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Verificar que el usuario existe y está activo
    user = get_user_by_email(db, email=email)
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no encontrado o inactivo"
        )
    
    # Generar nuevos tokens
    new_access_token = create_access_token(subject=user.email)
    new_refresh_token = create_refresh_token(subject=user.email)
    
    return Token(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
        token_type="bearer"
    )


# ==========================================
# Test Protected Endpoint
# ==========================================

@router.get(
    "/test",
    summary="Probar autenticación",
    responses={
        200: {"description": "Autenticación exitosa"},
        401: {"description": "No autenticado"},
    }
)
def test_auth(current_user: User = Depends(get_current_user)):
    """
    Endpoint de prueba para verificar autenticación.
    
    Requiere un token válido en el header:
    `Authorization: Bearer <access_token>`
    
    Si el token es válido, retorna info del usuario.
    """
    return {
        "message": "¡Autenticación exitosa!",
        "user": {
            "id": current_user.id,
            "email": current_user.email,
            "role": current_user.role,
        }
    }

