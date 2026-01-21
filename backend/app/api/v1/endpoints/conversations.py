"""
Conversations Endpoints

Endpoints para gestionar conversaciones entre usuarios y agentes.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_active_user
from app.models.user import User
from app.models.property import Property
from app.schemas.conversation import (
    ConversationCreate,
    ConversationResponse,
    ConversationListResponse,
    ConversationUpdateStatus,
    CONVERSATION_STATUS,
)
from app.schemas.message import MessageCreate
from app.crud.conversation import (
    create_conversation,
    get_user_conversations,
    get_agent_conversations,
    get_conversation,
    update_conversation_status,
    get_unread_count,
)
from app.crud.user import get_user
from app.core.email_service import email_service
from app.crud.message import create_message
from app.crud.property import get_property

router = APIRouter()


@router.post(
    "",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear conversación"
)
def create_conversation_endpoint(
    conversation_in: ConversationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Crear una nueva conversación sobre una propiedad.
    El usuario contacta al dueño de la propiedad.
    """
    # Verificar que la propiedad existe
    property = get_property(db, conversation_in.property_id)
    if not property:
        raise HTTPException(status_code=404, detail="Propiedad no encontrada")
    
    # El agente es el dueño de la propiedad
    agent_id = property.owner_id
    
    # No permitir que el agente se contacte a sí mismo
    if current_user.id == agent_id:
        raise HTTPException(
            status_code=400,
            detail="No puedes crear una conversación contigo mismo"
        )
    
    # Crear conversación
    conversation = create_conversation(
        db,
        user_id=current_user.id,
        agent_id=agent_id,
        conversation_in=conversation_in,
    )
    
    # Crear mensaje inicial
    initial_message = MessageCreate(
        conversation_id=conversation.id,
        content=conversation_in.initial_message,
        message_type="text"
    )
    
    create_message(db, current_user.id, initial_message)
    
    # Refrescar para obtener datos actualizados
    db.refresh(conversation)

    # Notificar por email al agente si es una solicitud de visita
    try:
        subject = conversation.subject or conversation_in.subject or ""
        if subject.startswith("Solicitud de visita"):
            agent = get_user(db, agent_id)
            if agent and agent.email:
                property_title = property.title
                seeker_name = current_user.full_name or current_user.email
                html_body = f"""
                <p>Hola {agent.full_name or agent.email},</p>
                <p>Has recibido una nueva <strong>solicitud de visita</strong> para la propiedad:</p>
                <p><strong>{property_title}</strong></p>
                <p>De parte de: <strong>{seeker_name}</strong></p>
                <p>Mensaje inicial:</p>
                <blockquote>{conversation_in.initial_message}</blockquote>
                <p>Puedes responder desde tu panel de Viennify en la sección de conversaciones.</p>
                """
                text_body = (
                    f"Hola {agent.full_name or agent.email},\n\n"
                    f"Has recibido una nueva SOLICITUD DE VISITA para la propiedad:\n"
                    f"{property_title}\n\n"
                    f"De parte de: {seeker_name}\n\n"
                    f"Mensaje inicial:\n{conversation_in.initial_message}\n\n"
                    "Responde desde tu panel de Viennify en la sección de conversaciones."
                )
                email_service.send_email(
                    subject=f"[Viennify] {subject}",
                    to_emails=[agent.email],
                    html_body=html_body,
                    text_body=text_body,
                )
    except Exception as e:
        # No romper el flujo si el email falla
        print(f"[Conversations] Error enviando email de solicitud de visita: {e}")

    return ConversationResponse.model_validate(conversation)


@router.get(
    "/my",
    response_model=ConversationListResponse,
    summary="Mis conversaciones (usuario)"
)
def list_my_conversations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None, description=f"Filtrar por estado: {CONVERSATION_STATUS}"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Listar conversaciones del usuario actual"""
    skip = (page - 1) * page_size
    items, total = get_user_conversations(db, current_user.id, skip, page_size, status)
    total_pages = (total + page_size - 1) // page_size
    unread = get_unread_count(db, current_user.id, is_agent=False)
    
    return ConversationListResponse(
        items=[ConversationResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        unread_total=unread,
    )


@router.get(
    "/agent",
    response_model=ConversationListResponse,
    summary="Conversaciones del agente"
)
def list_agent_conversations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None, description=f"Filtrar por estado: {CONVERSATION_STATUS}"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Listar conversaciones donde el usuario actual es el agente"""
    if current_user.role not in ['agent', 'admin']:
        raise HTTPException(status_code=403, detail="Solo agentes pueden acceder")
    
    skip = (page - 1) * page_size
    items, total = get_agent_conversations(db, current_user.id, skip, page_size, status)
    total_pages = (total + page_size - 1) // page_size
    unread = get_unread_count(db, current_user.id, is_agent=True)
    
    return ConversationListResponse(
        items=[ConversationResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        unread_total=unread,
    )


@router.get(
    "/{conversation_id}",
    response_model=ConversationResponse,
    summary="Obtener conversación"
)
def get_conversation_endpoint(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Obtener detalles de una conversación"""
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    # Verificar que el usuario es parte de la conversación
    if current_user.id not in [conversation.user_id, conversation.agent_id]:
        raise HTTPException(status_code=403, detail="No tienes acceso a esta conversación")
    
    return ConversationResponse.model_validate(conversation)


@router.patch(
    "/{conversation_id}/status",
    response_model=ConversationResponse,
    summary="Actualizar estado de conversación"
)
def update_conversation_status_endpoint(
    conversation_id: int,
    status_update: ConversationUpdateStatus,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Actualizar estado de una conversación (open, closed, archived)"""
    if status_update.status not in CONVERSATION_STATUS:
        raise HTTPException(
            status_code=400,
            detail=f"Estado inválido. Opciones: {CONVERSATION_STATUS}"
        )
    
    conversation = get_conversation(db, conversation_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversación no encontrada")
    
    # Verificar que el usuario es parte de la conversación
    if current_user.id not in [conversation.user_id, conversation.agent_id]:
        raise HTTPException(status_code=403, detail="No tienes acceso a esta conversación")
    
    updated = update_conversation_status(db, conversation_id, status_update.status)
    
    return ConversationResponse.model_validate(updated)

