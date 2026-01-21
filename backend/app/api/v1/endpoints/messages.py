"""
Messages Endpoints

Endpoints para gestionar mensajes dentro de conversaciones.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_active_user
from app.models.user import User
from app.schemas.message import (
    MessageCreate,
    MessageResponse,
    MessageListResponse,
    MessageMarkRead,
)
from app.crud.message import (
    create_message,
    get_conversation_messages,
    get_unread_messages,
    mark_messages_as_read,
    mark_conversation_messages_as_read,
    get_total_unread_count,
)
from app.crud.conversation import get_conversation

router = APIRouter()


@router.post(
    "",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Enviar mensaje"
)
def send_message(
    message_in: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Enviar un mensaje en una conversación.
    Solo los participantes de la conversación pueden enviar mensajes.
    """
    # Verificar que la conversación existe y el usuario es parte de ella
    conversation = get_conversation(db, message_in.conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    if current_user.id not in [conversation.user_id, conversation.agent_id]:
        raise HTTPException(
            status_code=403,
            detail="No tienes acceso a esta conversación"
        )
    
    # Crear mensaje
    try:
        message = create_message(db, current_user.id, message_in)
        return MessageResponse.model_validate(message)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get(
    "/conversation/{conversation_id}",
    response_model=MessageListResponse,
    summary="Obtener mensajes de conversación"
)
def get_messages_by_conversation(
    conversation_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Obtener todos los mensajes de una conversación"""
    # Verificar acceso
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    if current_user.id not in [conversation.user_id, conversation.agent_id]:
        raise HTTPException(status_code=403, detail="No tienes acceso a esta conversación")
    
    # Obtener mensajes
    skip = (page - 1) * page_size
    items, total = get_conversation_messages(db, conversation_id, skip, page_size)
    
    # Contar mensajes no leídos
    unread = len(get_unread_messages(db, current_user.id, conversation_id))
    
    return MessageListResponse(
        items=[MessageResponse.model_validate(i) for i in items],
        total=total,
        conversation_id=conversation_id,
        unread_count=unread,
    )


@router.post(
    "/mark-read",
    summary="Marcar mensajes como leídos"
)
def mark_read(
    mark_read_data: MessageMarkRead,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Marcar mensajes específicos como leídos"""
    count = mark_messages_as_read(db, mark_read_data.message_ids, current_user.id)
    return {"marked_as_read": count}


@router.post(
    "/conversation/{conversation_id}/mark-read",
    summary="Marcar conversación como leída"
)
def mark_conversation_read(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Marcar todos los mensajes de una conversación como leídos"""
    # Verificar acceso
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    if current_user.id not in [conversation.user_id, conversation.agent_id]:
        raise HTTPException(status_code=403, detail="No tienes acceso a esta conversación")
    
    count = mark_conversation_messages_as_read(db, conversation_id, current_user.id)
    return {"marked_as_read": count}


@router.get(
    "/unread-count",
    summary="Obtener total de mensajes no leídos"
)
def get_unread_count_endpoint(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Obtener total de mensajes no leídos del usuario actual"""
    count = get_total_unread_count(db, current_user.id)
    return {"unread_count": count}

