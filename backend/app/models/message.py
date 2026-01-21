"""
Message Model

Modelo para mensajes individuales dentro de conversaciones.
"""

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, 
    ForeignKey, Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Message(Base):
    """
    Modelo de Mensaje
    
    Representa un mensaje individual dentro de una conversación.
    
    Attributes:
        id: Identificador único
        conversation_id: ID de la conversación
        sender_id: ID del usuario que envía (puede ser user o agent)
        receiver_id: ID del usuario que recibe
        
        content: Contenido del mensaje
        is_read: Si el mensaje fue leído
        read_at: Timestamp de lectura
        
        message_type: text, system, notification
    """
    
    __tablename__ = "messages"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Foreign Keys
    # ==========================================
    conversation_id = Column(
        Integer,
        ForeignKey("conversations.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    sender_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    receiver_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    # ==========================================
    # Message Content
    # ==========================================
    content = Column(Text, nullable=False)
    
    message_type = Column(
        String(50),
        default="text"
    )  # text, system, notification
    
    # ==========================================
    # Read Status
    # ==========================================
    is_read = Column(Boolean, default=False, index=True)
    read_at = Column(DateTime(timezone=True))
    
    # ==========================================
    # Metadata
    # ==========================================
    is_from_agent = Column(Boolean, default=False)  # Para queries rápidas
    
    # ==========================================
    # Timestamps
    # ==========================================
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True
    )
    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )
    
    # ==========================================
    # Relationships
    # ==========================================
    conversation = relationship(
        "Conversation",
        back_populates="messages"
    )
    
    sender = relationship(
        "User",
        foreign_keys=[sender_id],
        backref="sent_messages"
    )
    
    receiver = relationship(
        "User",
        foreign_keys=[receiver_id],
        backref="received_messages"
    )

