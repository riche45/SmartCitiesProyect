"""
User Endpoints

Endpoints para gestión de usuarios y perfiles.

Endpoints:
- GET  /users/me           → Obtener mi perfil
- PUT  /users/me           → Actualizar mi perfil
- GET  /users/{id}         → Ver perfil público (agentes)
- GET  /users              → Listar usuarios (admin)
"""

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.api.deps import (
    get_db,
    get_current_user,
    get_current_active_user,
    get_current_admin,
)
from app.crud.user import (
    get_user,
    get_users,
    update_user,
    update_user_password,
)
from app.core.security import verify_password
from app.models.user import User
from app.schemas.user import (
    UserResponse,
    UserUpdate,
    UserUpdatePassword,
)


router = APIRouter()


# ==========================================
# Current User Endpoints
# ==========================================

@router.get(
    "/me",
    response_model=UserResponse,
    summary="Obtener mi perfil",
)
def get_current_user_profile(
    current_user: User = Depends(get_current_active_user)
):
    """
    Retorna el perfil del usuario autenticado.
    
    **Requiere:** Token de acceso válido
    
    Este endpoint es usado por el frontend para:
    - Mostrar nombre en el navbar
    - Cargar datos del perfil
    - Verificar estado de sesión
    
    **Response:**
    ```json
    {
        "id": 1,
        "email": "usuario@email.com",
        "full_name": "Juan García",
        "role": "user",
        "is_active": true,
        "is_verified": false,
        "created_at": "2024-01-15T10:30:00Z"
    }
    ```
    """
    return current_user


@router.put(
    "/me",
    response_model=UserResponse,
    summary="Actualizar mi perfil",
)
def update_current_user_profile(
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Actualiza el perfil del usuario autenticado.
    
    **Campos actualizables:**
    - full_name
    - phone
    - avatar_url
    - bio
    - company_name (si es agente)
    - license_number (si es agente)
    
    **Nota:** Solo se actualizan los campos enviados.
    Los campos no incluidos en el request mantienen su valor.
    
    **Ejemplo request:**
    ```json
    {
        "full_name": "Juan García López",
        "phone": "+34 612 345 678"
    }
    ```
    """
    user = update_user(db, current_user, user_in)
    return user


@router.post(
    "/me/password",
    response_model=UserResponse,
    summary="Cambiar mi password",
)
def change_password(
    password_in: UserUpdatePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Cambia el password del usuario autenticado.
    
    **Requiere:**
    - current_password: Password actual (para verificación)
    - new_password: Nuevo password (mín 8 chars, letra + número)
    
    **Ejemplo request:**
    ```json
    {
        "current_password": "MiPasswordActual123",
        "new_password": "MiNuevoPassword456"
    }
    ```
    """
    # Verificar password actual
    if not verify_password(password_in.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password actual incorrecto"
        )
    
    # Actualizar password
    user = update_user_password(db, current_user, password_in.new_password)
    return user


# ==========================================
# Public User Endpoints
# ==========================================

@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Ver perfil público",
)
def get_user_profile(
    user_id: int,
    db: Session = Depends(get_db)
):
    """
    Obtiene el perfil público de un usuario.
    
    Principalmente usado para ver perfiles de agentes.
    
    **No requiere autenticación** (es público).
    
    **Nota:** Solo retorna información pública,
    nunca passwords ni datos sensibles.
    """
    user = get_user(db, user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    # Solo mostrar usuarios activos públicamente
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )
    
    return user


# ==========================================
# Admin Endpoints
# ==========================================

@router.get(
    "/",
    response_model=List[UserResponse],
    summary="Listar usuarios (Admin)",
)
def list_users(
    skip: int = Query(0, ge=0, description="Registros a saltar"),
    limit: int = Query(20, ge=1, le=100, description="Máximo de registros"),
    role: Optional[str] = Query(None, description="Filtrar por rol"),
    is_active: Optional[bool] = Query(None, description="Filtrar por estado"),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)  # Solo admins
):
    """
    Lista todos los usuarios del sistema.
    
    **Solo administradores.**
    
    **Query parameters:**
    - skip: Registros a saltar (paginación)
    - limit: Máximo de registros (1-100)
    - role: Filtrar por rol (user, agent, admin)
    - is_active: Filtrar por estado activo
    
    **Ejemplo:**
    `GET /users?role=agent&is_active=true&limit=10`
    """
    users = get_users(
        db,
        skip=skip,
        limit=limit,
        role=role,
        is_active=is_active
    )
    return users

