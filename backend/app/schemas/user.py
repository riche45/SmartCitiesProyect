"""
User Schemas

Schemas de Pydantic para validación de usuarios.

Patrón común:
- Base: Campos compartidos
- Create: Campos para crear (incluye password)
- Update: Campos opcionales para actualizar
- Response: Campos que se retornan (NUNCA el password)
- InDB: Campos internos (incluye hashed_password)
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator
import re


# ==========================================
# Base Schema
# ==========================================

class UserBase(BaseModel):
    """
    Campos base compartidos por todos los schemas de usuario.
    
    Nota: NO incluye password porque:
    - Create necesita plain password
    - Response NUNCA debe exponer passwords
    """
    email: EmailStr  # Pydantic valida formato de email automáticamente
    full_name: Optional[str] = Field(None, max_length=200)
    phone: Optional[str] = Field(None, max_length=20)


# ==========================================
# Create Schema (para registro)
# ==========================================

class UserCreate(UserBase):
    """
    Schema para crear un usuario nuevo.
    
    Validaciones:
    - email: Formato válido (EmailStr)
    - password: Mínimo 8 caracteres, debe tener letra y número
    """
    password: str = Field(..., min_length=8, max_length=100)
    
    @field_validator('password')
    @classmethod
    def password_strength(cls, v: str) -> str:
        """
        Valida que el password sea seguro.
        
        Reglas:
        - Mínimo 8 caracteres (ya validado por Field)
        - Al menos una letra
        - Al menos un número
        """
        if not re.search(r'[a-zA-Z]', v):
            raise ValueError('El password debe contener al menos una letra')
        if not re.search(r'\d', v):
            raise ValueError('El password debe contener al menos un número')
        return v


# ==========================================
# Update Schema (para actualizar perfil)
# ==========================================

class UserUpdate(BaseModel):
    """
    Schema para actualizar usuario.
    
    Todos los campos son opcionales.
    Solo se actualizan los campos que se envían.
    """
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(None, max_length=200)
    phone: Optional[str] = Field(None, max_length=20)
    avatar_url: Optional[str] = Field(None, max_length=500)
    bio: Optional[str] = None
    
    # Campos de agente
    company_name: Optional[str] = Field(None, max_length=200)
    license_number: Optional[str] = Field(None, max_length=50)


class UserUpdatePassword(BaseModel):
    """Schema para cambiar password."""
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    
    @field_validator('new_password')
    @classmethod
    def password_strength(cls, v: str) -> str:
        """Valida fortaleza del nuevo password."""
        if not re.search(r'[a-zA-Z]', v):
            raise ValueError('El password debe contener al menos una letra')
        if not re.search(r'\d', v):
            raise ValueError('El password debe contener al menos un número')
        return v


# ==========================================
# Response Schema (lo que retorna la API)
# ==========================================

class UserResponse(UserBase):
    """
    Schema de respuesta para usuario.
    
    IMPORTANTE: NUNCA incluye password ni hashed_password.
    Solo campos seguros para exponer al frontend.
    """
    id: int
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    
    # Campos de agente
    company_name: Optional[str] = None
    license_number: Optional[str] = None
    
    # Estado
    is_active: bool
    is_verified: bool
    role: str
    
    # Timestamps
    created_at: datetime
    last_login: Optional[datetime] = None
    
    class Config:
        """
        Configuración de Pydantic.
        
        from_attributes=True permite crear el schema
        desde un objeto SQLAlchemy:
        
        user_db = db.query(User).first()
        user_response = UserResponse.model_validate(user_db)
        """
        from_attributes = True


# ==========================================
# Internal Schema (solo uso interno)
# ==========================================

class UserInDB(UserBase):
    """
    Schema interno que incluye el hashed_password.
    
    SOLO para uso interno del servidor.
    NUNCA retornar esto como response.
    """
    id: int
    hashed_password: str
    is_active: bool
    is_verified: bool
    role: str
    
    class Config:
        from_attributes = True


# ==========================================
# Login Schema
# ==========================================

class UserLogin(BaseModel):
    """Schema para login."""
    email: EmailStr
    password: str


# ==========================================
# Additional Schemas
# ==========================================

class UserWithProperties(UserResponse):
    """Usuario con sus propiedades (para perfiles públicos de agentes)."""
    properties_count: int = 0
    
    class Config:
        from_attributes = True


class UserRegisterResponse(UserResponse):
    """
    Response extendido para el registro que incluye información adicional.
    
    Campos adicionales:
    - valuations_found: Número de valoraciones previas asociadas al nuevo usuario
    """
    valuations_found: int = 0
    
    class Config:
        from_attributes = True