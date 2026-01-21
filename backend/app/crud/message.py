"""
Message CRUD

Operaciones CRUD para mensajes.
"""

from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc, and_
from datetime import datetime

from app.models.message import Message
from app.models.conversation import Conversation
from app.schemas.message import MessageCreate
from app.crud.conversation import update_last_message_info


def create_message(
    db: Session,
    sender_id: int,
    message_in: MessageCreate,
) -> Message:
    """
    Crear un nuevo mensaje.
    Actualiza automáticamente la info de último mensaje en la conversación.
    """
    # Obtener conversación para determinar receptor
    conversation = db.query(Conversation).filter(
        Conversation.id == message_in.conversation_id
    ).first()
    
    if not conversation:
        raise ValueError("Conversación no encontrada")
    
    # Determinar receptor (el que NO es el sender)
    receiver_id = conversation.agent_id if sender_id == conversation.user_id else conversation.user_id
    is_from_agent = sender_id == conversation.agent_id
    
    # Crear mensaje
    db_message = Message(
        conversation_id=message_in.conversation_id,
        sender_id=sender_id,
        receiver_id=receiver_id,
        content=message_in.content,
        message_type=message_in.message_type,
        is_from_agent=is_from_agent,
        is_read=False,
    )
    
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    
    # Actualizar info de último mensaje en conversación
    update_last_message_info(
        db,
        message_in.conversation_id,
        message_in.content,
        sender_id
    )
    
    return db_message


def get_conversation_messages(
    db: Session,
    conversation_id: int,
    skip: int = 0,
    limit: int = 50,
) -> Tuple[List[Message], int]:
    """Obtener mensajes de una conversación"""
    query = db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.created_at)  # Orden cronológico
    
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    
    return items, total


def get_unread_messages(
    db: Session,
    user_id: int,
    conversation_id: Optional[int] = None,
) -> List[Message]:
    """Obtener mensajes no leídos para un usuario"""
    query = db.query(Message).filter(
        Message.receiver_id == user_id,
        Message.is_read == False
    )
    
    if conversation_id:
        query = query.filter(Message.conversation_id == conversation_id)
    
    return query.order_by(Message.created_at).all()


def mark_messages_as_read(
    db: Session,
    message_ids: List[int],
    user_id: int,
) -> int:
    """
    Marcar mensajes como leídos.
    Solo marca los mensajes donde user_id es el receptor.
    Retorna cantidad de mensajes marcados.
    """
    updated = db.query(Message).filter(
        Message.id.in_(message_ids),
        Message.receiver_id == user_id,
        Message.is_read == False
    ).update(
        {
            "is_read": True,
            "read_at": datetime.utcnow()
        },
        synchronize_session=False
    )
    
    db.commit()
    return updated


def mark_conversation_messages_as_read(
    db: Session,
    conversation_id: int,
    user_id: int,
) -> int:
    """
    Marcar todos los mensajes de una conversación como leídos.
    Solo marca los mensajes donde user_id es el receptor.
    """
    updated = db.query(Message).filter(
        Message.conversation_id == conversation_id,
        Message.receiver_id == user_id,
        Message.is_read == False
    ).update(
        {
            "is_read": True,
            "read_at": datetime.utcnow()
        },
        synchronize_session=False
    )
    
    db.commit()
    
    # Resetear contador de no leídos en la conversación
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id
    ).first()
    
    if conversation:
        if user_id == conversation.user_id:
            conversation.unread_count_user = 0
        elif user_id == conversation.agent_id:
            conversation.unread_count_agent = 0
        db.commit()
    
    return updated


def get_total_unread_count(db: Session, user_id: int) -> int:
    """Obtener total de mensajes no leídos para un usuario"""
    return db.query(Message).filter(
        Message.receiver_id == user_id,
        Message.is_read == False
    ).count()

