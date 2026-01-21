"""
Favorite Model

Modelo para relación N:M entre usuarios y propiedades favoritas.
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Favorite(Base):
    """
    Modelo de Favorito
    
    Representa la relación entre un usuario y sus propiedades favoritas.
    Es una tabla de asociación para la relación N:M.
    
    Attributes:
        id: Identificador único
        user_id: ID del usuario
        property_id: ID de la propiedad
        created_at: Cuándo se agregó a favoritos
        notes: Notas personales del usuario sobre la propiedad
    """
    
    __tablename__ = "favorites"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Foreign Keys
    # ==========================================
    user_id = Column(
        Integer, 
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    property_id = Column(
        Integer, 
        ForeignKey("properties.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    # ==========================================
    # Additional Fields
    # ==========================================
    notes = Column(String(500))  # Notas personales del usuario
    
    # ==========================================
    # Timestamps
    # ==========================================
    created_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(),
        nullable=False
    )
    
    # ==========================================
    # Constraints
    # ==========================================
    __table_args__ = (
        UniqueConstraint('user_id', 'property_id', name='uq_user_property_favorite'),
    )
    
    # ==========================================
    # Relationships
    # ==========================================
    user = relationship("User", back_populates="favorites")
    favorite_property = relationship("Property", back_populates="favorited_by")
    
    # ==========================================
    # Methods
    # ==========================================
    
    def __repr__(self):
        return f"<Favorite(user_id={self.user_id}, property_id={self.property_id})>"

