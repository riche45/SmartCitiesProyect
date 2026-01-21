"""
Conversation CRUD

Operaciones CRUD para conversaciones.
"""

from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_, and_, func
from datetime import datetime

from app.models.conversation import Conversation
from app.models.message import Message
from app.models.property import Property
from app.models.user import User
from app.schemas.conversation import ConversationCreate


def create_conversation(
    db: Session,
    user_id: int,
    agent_id: int,
    conversation_in: ConversationCreate,
) -> Conversation:
    """
    Crear una nueva conversación.
    Verificar si ya existe una conversación entre este usuario y agente sobre esta propiedad.
    """
    # Verificar si ya existe una conversación
    existing = db.query(Conversation).filter(
        Conversation.property_id == conversation_in.property_id,
        Conversation.user_id == user_id,
        Conversation.agent_id == agent_id,
    ).first()
    
    if existing:
        return existing  # Retornar conversación existente
    
    # Crear nueva conversación
    db_conversation = Conversation(
        property_id=conversation_in.property_id,
        user_id=user_id,
        agent_id=agent_id,
        subject=conversation_in.subject,
        status="open",
        unread_count_agent=1,  # El agente tiene 1 mensaje sin leer (el inicial)
    )
    
    db.add(db_conversation)
    db.commit()
    db.refresh(db_conversation)
    
    return db_conversation


def get_user_conversations(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 20,
    status: Optional[str] = None,
) -> Tuple[List[Conversation], int]:
    """Obtener conversaciones de un usuario"""
    query = db.query(Conversation).filter(Conversation.user_id == user_id)
    
    if status:
        query = query.filter(Conversation.status == status)
    
    query = query.order_by(desc(Conversation.last_message_at))
    
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    
    return items, total


def get_agent_conversations(
    db: Session,
    agent_id: int,
    skip: int = 0,
    limit: int = 20,
    status: Optional[str] = None,
) -> Tuple[List[Conversation], int]:
    """Obtener conversaciones de un agente"""
    query = db.query(Conversation).filter(Conversation.agent_id == agent_id)
    
    if status:
        query = query.filter(Conversation.status == status)
    
    query = query.order_by(desc(Conversation.last_message_at))
    
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    
    return items, total


def get_conversation(
    db: Session,
    conversation_id: int,
) -> Optional[Conversation]:
    """Obtener conversación por ID"""
    return db.query(Conversation).filter(Conversation.id == conversation_id).first()


def update_conversation_status(
    db: Session,
    conversation_id: int,
    new_status: str,
) -> Optional[Conversation]:
    """Actualizar estado de conversación"""
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        return None
    
    conversation.status = new_status
    db.commit()
    db.refresh(conversation)
    
    return conversation


def update_last_message_info(
    db: Session,
    conversation_id: int,
    message_preview: str,
    sender_id: int,
) -> None:
    """Actualizar información del último mensaje en la conversación"""
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        return
    
    conversation.last_message_at = datetime.utcnow()
    conversation.last_message_preview = message_preview[:150]  # Max 150 chars
    conversation.last_message_sender_id = sender_id
    
    # Incrementar contador de no leídos según quién envió
    if sender_id == conversation.user_id:
        conversation.unread_count_agent += 1
    else:
        conversation.unread_count_user += 1
    
    db.commit()


def mark_conversation_as_read(
    db: Session,
    conversation_id: int,
    user_id: int,
    is_agent: bool = False,
) -> None:
    """Marcar conversación como leída (resetear contador de no leídos)"""
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        return
    
    if is_agent:
        conversation.unread_count_agent = 0
    else:
        conversation.unread_count_user = 0
    
    db.commit()


def get_unread_count(db: Session, user_id: int, is_agent: bool = False) -> int:
    """Obtener total de conversaciones con mensajes no leídos"""
    if is_agent:
        count = db.query(Conversation).filter(
            Conversation.agent_id == user_id,
            Conversation.unread_count_agent > 0
        ).count()
    else:
        count = db.query(Conversation).filter(
            Conversation.user_id == user_id,
            Conversation.unread_count_user > 0
        ).count()
    
    return count

