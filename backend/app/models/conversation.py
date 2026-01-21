"""
Conversation Model

Modelo para conversaciones entre usuarios y agentes/propietarios.
Cada conversación está vinculada a una propiedad específica.
"""

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, 
    ForeignKey, Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Conversation(Base):
    """
    Modelo de Conversación
    
    Representa una conversación entre un usuario y un agente/propietario
    sobre una propiedad específica.
    
    Attributes:
        id: Identificador único
        property_id: ID de la propiedad sobre la que se conversa
        user_id: ID del usuario (comprador/inquilino)
        agent_id: ID del agente/propietario
        
        subject: Asunto inicial de la conversación
        status: open, closed, archived
        
        unread_count_user: Mensajes no leídos por el usuario
        unread_count_agent: Mensajes no leídos por el agente
        
        last_message_at: Timestamp del último mensaje
        last_message_preview: Preview del último mensaje (max 100 chars)
    """
    
    __tablename__ = "conversations"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Foreign Keys
    # ==========================================
    property_id = Column(
        Integer,
        ForeignKey("properties.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    agent_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    # ==========================================
    # Conversation Details
    # ==========================================
    subject = Column(String(200), nullable=False)  # Asunto inicial
    
    status = Column(
        String(50),
        default="open",
        index=True
    )  # open, closed, archived
    
    # ==========================================
    # Unread Counts
    # ==========================================
    unread_count_user = Column(Integer, default=0)
    unread_count_agent = Column(Integer, default=0)
    
    # ==========================================
    # Last Message Info (para listado rápido)
    # ==========================================
    last_message_at = Column(DateTime(timezone=True))
    last_message_preview = Column(String(150))  # Preview del último mensaje
    last_message_sender_id = Column(Integer)  # Quién envió el último mensaje
    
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
    
    # ==========================================
    # Relationships
    # ==========================================
    conversation_property = relationship(
        "Property",
        foreign_keys=[property_id],
        backref="property_conversations"
    )
    
    user = relationship(
        "User",
        foreign_keys=[user_id],
        backref="user_conversations"
    )
    
    agent = relationship(
        "User",
        foreign_keys=[agent_id],
        backref="agent_conversations"
    )
    
    messages = relationship(
        "Message",
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="Message.created_at"
    )
    
    # ==========================================
    # Indexes
    # ==========================================
    __table_args__ = (
        # Index para búsquedas rápidas
        # Ya definidos con index=True en las columnas
    )

