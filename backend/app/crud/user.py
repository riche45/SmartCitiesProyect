"""
User CRUD Operations

Operaciones de base de datos para usuarios.

Todas las funciones:
- Reciben 'db: Session' como primer parámetro
- Son sincrónicas (SQLAlchemy sync)
- Retornan el objeto o None si no existe
"""

from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import or_
from datetime import datetime

from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash, verify_password


# ==========================================
# Read Operations
# ==========================================

def get_user(db: Session, user_id: int) -> Optional[User]:
    """
    Obtiene un usuario por su ID.
    
    Args:
        db: Sesión de base de datos
        user_id: ID del usuario
        
    Returns:
        User si existe, None si no
        
    Ejemplo:
        >>> user = get_user(db, user_id=1)
        >>> if user:
        ...     print(user.email)
    """
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """
    Obtiene un usuario por su email.
    
    Args:
        db: Sesión de base de datos
        email: Email del usuario
        
    Returns:
        User si existe, None si no
        
    Usado principalmente para:
    - Login (verificar credenciales)
    - Registro (verificar que email no existe)
    """
    return db.query(User).filter(User.email == email).first()


def get_users(
    db: Session, 
    skip: int = 0, 
    limit: int = 100,
    role: Optional[str] = None,
    is_active: Optional[bool] = None
) -> List[User]:
    """
    Obtiene lista de usuarios con paginación y filtros.
    
    Args:
        db: Sesión de base de datos
        skip: Registros a saltar (para paginación)
        limit: Máximo de registros a retornar
        role: Filtrar por rol (user, agent, admin)
        is_active: Filtrar por estado activo
        
    Returns:
        Lista de usuarios
        
    Ejemplo:
        >>> # Obtener primeros 20 agentes activos
        >>> agents = get_users(db, limit=20, role="agent", is_active=True)
    """
    query = db.query(User)
    
    if role:
        query = query.filter(User.role == role)
    
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    
    return query.offset(skip).limit(limit).all()


# ==========================================
# Create Operations
# ==========================================

def create_user(
    db: Session, 
    user_in: UserCreate,
    role: str = "user"
) -> User:
    """
    Crea un nuevo usuario.
    
    Args:
        db: Sesión de base de datos
        user_in: Datos del usuario (schema Pydantic)
        role: Rol inicial (user, agent, admin)
        
    Returns:
        Usuario creado
        
    Proceso:
    1. Hashear el password (NUNCA guardar en texto plano)
    2. Crear objeto User con datos
    3. Guardar en DB
    4. Retornar usuario creado
    
    Ejemplo:
        >>> user_data = UserCreate(
        ...     email="nuevo@email.com",
        ...     password="MiPassword123"
        ... )
        >>> user = create_user(db, user_data)
        >>> print(user.id)  # ID asignado por DB
    """
    # Hashear el password
    hashed_password = get_password_hash(user_in.password)
    
    # Crear objeto User
    db_user = User(
        email=user_in.email,
        hashed_password=hashed_password,
        full_name=user_in.full_name,
        phone=user_in.phone,
        role=role,
        is_active=True,
        is_verified=False,  # Requiere verificación de email
    )
    
    # Guardar en base de datos
    db.add(db_user)
    db.commit()
    db.refresh(db_user)  # Actualiza el objeto con los datos de DB (ej: id generado)
    
    return db_user


# ==========================================
# Update Operations
# ==========================================

def update_user(
    db: Session, 
    db_user: User, 
    user_in: UserUpdate
) -> User:
    """
    Actualiza un usuario existente.
    
    Args:
        db: Sesión de base de datos
        db_user: Usuario a actualizar (objeto SQLAlchemy)
        user_in: Datos nuevos (schema Pydantic)
        
    Returns:
        Usuario actualizado
        
    Nota:
        Solo actualiza los campos que se envían (not None).
        Esto permite actualizaciones parciales.
    """
    # Obtener datos como diccionario, excluyendo valores None
    update_data = user_in.model_dump(exclude_unset=True)
    
    # Actualizar cada campo
    for field, value in update_data.items():
        setattr(db_user, field, value)
    
    db.commit()
    db.refresh(db_user)
    
    return db_user


def update_user_password(
    db: Session,
    db_user: User,
    new_password: str
) -> User:
    """
    Actualiza el password de un usuario.
    
    Args:
        db: Sesión de base de datos
        db_user: Usuario a actualizar
        new_password: Nuevo password (texto plano)
        
    Returns:
        Usuario actualizado
    """
    db_user.hashed_password = get_password_hash(new_password)
    db.commit()
    db.refresh(db_user)
    return db_user


def update_last_login(db: Session, db_user: User) -> User:
    """
    Actualiza la fecha de último login.
    
    Se llama cada vez que el usuario hace login exitoso.
    """
    db_user.last_login = datetime.utcnow()
    db.commit()
    db.refresh(db_user)
    return db_user


# ==========================================
# Authentication
# ==========================================

def authenticate_user(
    db: Session, 
    email: str, 
    password: str
) -> Optional[User]:
    """
    Autentica un usuario con email y password.
    
    Args:
        db: Sesión de base de datos
        email: Email del usuario
        password: Password en texto plano
        
    Returns:
        User si las credenciales son correctas, None si no
        
    Proceso:
    1. Buscar usuario por email
    2. Si no existe → None
    3. Verificar password con hash
    4. Si no coincide → None
    5. Si todo OK → retornar usuario
    
    Ejemplo:
        >>> user = authenticate_user(db, "user@email.com", "password123")
        >>> if user:
        ...     print("Login exitoso!")
        ... else:
        ...     print("Credenciales incorrectas")
    """
    # Buscar usuario por email
    user = get_user_by_email(db, email)
    
    if not user:
        return None
    
    # Verificar password
    if not verify_password(password, user.hashed_password):
        return None
    
    return user


# ==========================================
# Delete Operations
# ==========================================

def delete_user(db: Session, user_id: int) -> bool:
    """
    Elimina un usuario (soft delete recomendado en producción).
    
    Args:
        db: Sesión de base de datos
        user_id: ID del usuario a eliminar
        
    Returns:
        True si se eliminó, False si no existía
    """
    user = get_user(db, user_id)
    if not user:
        return False
    
    db.delete(user)
    db.commit()
    return True


def deactivate_user(db: Session, user_id: int) -> Optional[User]:
    """
    Desactiva un usuario (soft delete).
    
    Preferible a eliminar porque:
    - Mantiene historial
    - Permite reactivar
    - No rompe relaciones
    """
    user = get_user(db, user_id)
    if not user:
        return None
    
    user.is_active = False
    db.commit()
    db.refresh(user)
    return user

