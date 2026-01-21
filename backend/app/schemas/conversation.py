"""
Conversation Schemas

Schemas para conversaciones entre usuarios y agentes.
"""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# Constantes
CONVERSATION_STATUS = ["open", "closed", "archived"]


class ConversationBase(BaseModel):
    """Base para conversaciones"""
    subject: str = Field(..., min_length=1, max_length=200, description="Asunto de la conversación")


class ConversationCreate(ConversationBase):
    """Crear conversación"""
    property_id: int = Field(..., description="ID de la propiedad")
    initial_message: str = Field(..., min_length=10, max_length=2000, description="Mensaje inicial")


class ConversationResponse(BaseModel):
    """Respuesta de conversación"""
    id: int
    property_id: int
    user_id: int
    agent_id: int
    subject: str
    status: str
    unread_count_user: int
    unread_count_agent: int
    last_message_at: Optional[datetime] = None
    last_message_preview: Optional[str] = None
    last_message_sender_id: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # Datos enriquecidos (joins)
    property_title: Optional[str] = None
    property_address: Optional[str] = None
    property_main_image: Optional[str] = None
    user_full_name: Optional[str] = None
    user_email: Optional[str] = None
    agent_full_name: Optional[str] = None
    agent_email: Optional[str] = None

    class Config:
        from_attributes = True


class ConversationListResponse(BaseModel):
    """Lista paginada de conversaciones"""
    items: list[ConversationResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
    unread_total: int  # Total de conversaciones con mensajes no leídos


class ConversationUpdateStatus(BaseModel):
    """Actualizar estado de conversación"""
    status: str = Field(..., description=f"Nuevo estado: {CONVERSATION_STATUS}")

