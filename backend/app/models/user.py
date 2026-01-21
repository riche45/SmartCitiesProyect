"""
User Model

Modelo de usuario para autenticación y gestión de cuentas.
Soporta múltiples roles: user, agent, admin.
"""

from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class User(Base):
    """
    Modelo de Usuario
    
    Representa a un usuario en el sistema. Puede ser:
    - user: Usuario normal que busca propiedades
    - agent: Agente inmobiliario que publica propiedades
    - admin: Administrador del sistema
    
    Attributes:
        id: Identificador único
        email: Email único del usuario
        hashed_password: Password hasheado con bcrypt
        full_name: Nombre completo
        phone: Teléfono de contacto
        avatar_url: URL de la imagen de perfil
        bio: Biografía o descripción (para agentes)
        
        is_active: Si la cuenta está activa
        is_verified: Si el email ha sido verificado
        role: Rol del usuario (user, agent, admin)
        
        created_at: Fecha de creación
        updated_at: Fecha de última actualización
        last_login: Última fecha de login
    """
    
    __tablename__ = "users"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Authentication
    # ==========================================
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    
    # ==========================================
    # Profile Information
    # ==========================================
    full_name = Column(String(200))
    phone = Column(String(20))
    avatar_url = Column(String(500))
    bio = Column(Text)  # Descripción para agentes
    
    # ==========================================
    # Agent-specific fields
    # ==========================================
    company_name = Column(String(200))  # Nombre de la inmobiliaria
    license_number = Column(String(50))  # Número de licencia
    
    # ==========================================
    # Account Status
    # ==========================================
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    role = Column(String(50), default="user", nullable=False)  # user, agent, admin
    
    # ==========================================
    # Timestamps
    # ==========================================
    created_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(),
        nullable=False
    )
    updated_at = Column(
        DateTime(timezone=True), 
        onupdate=func.now()
    )
    last_login = Column(DateTime(timezone=True))
    
    # ==========================================
    # Relationships
    # ==========================================
    
    # Propiedades que el usuario ha publicado (como owner/agent)
    properties = relationship(
        "Property", 
        back_populates="owner",
        foreign_keys="Property.owner_id",
        lazy="dynamic"
    )
    
    # Propiedades favoritas del usuario
    favorites = relationship(
        "Favorite",
        back_populates="user",
        cascade="all, delete-orphan"
    )
    
    # Suscripciones del usuario
    subscriptions = relationship(
        "Subscription",
        back_populates="user",
        cascade="all, delete-orphan"
    )
    
    # Valoraciones solicitadas por el usuario
    valuations = relationship(
        "Valuation",
        back_populates="user",
        cascade="all, delete-orphan"
    )
    
    # ==========================================
    # Methods
    # ==========================================
    
    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}', role='{self.role}')>"
    
    @property
    def is_agent(self) -> bool:
        """Verifica si el usuario es agente"""
        return self.role == "agent"
    
    @property
    def is_admin(self) -> bool:
        """Verifica si el usuario es administrador"""
        return self.role == "admin"

