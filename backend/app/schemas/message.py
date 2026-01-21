"""
Message Schemas

Schemas para mensajes individuales dentro de conversaciones.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# Constantes
MESSAGE_TYPES = ["text", "system", "notification"]


class MessageCreate(BaseModel):
    """Crear mensaje"""
    conversation_id: int = Field(..., description="ID de la conversación")
    content: str = Field(..., min_length=1, max_length=2000, description="Contenido del mensaje")
    message_type: str = Field("text", description=f"Tipo de mensaje: {MESSAGE_TYPES}")


class MessageResponse(BaseModel):
    """Respuesta de mensaje"""
    id: int
    conversation_id: int
    sender_id: int
    receiver_id: int
    content: str
    message_type: str
    is_read: bool
    read_at: Optional[datetime] = None
    is_from_agent: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # Datos enriquecidos (opcional)
    sender_name: Optional[str] = None
    sender_email: Optional[str] = None

    class Config:
        from_attributes = True


class MessageListResponse(BaseModel):
    """Lista de mensajes de una conversación"""
    items: list[MessageResponse]
    total: int
    conversation_id: int
    unread_count: int  # Mensajes no leídos en esta conversación


class MessageMarkRead(BaseModel):
    """Marcar mensajes como leídos"""
    message_ids: list[int] = Field(..., description="IDs de mensajes a marcar como leídos")

