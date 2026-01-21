"""
Agent Leads Endpoints

Endpoints para que agentes gestionen leads (rent_to_own).
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_agent, get_current_admin
from app.models.user import User
from app.crud.rent_to_own_lead import (
    get_leads,
    get_lead,
    create_lead,
    update_lead,
)
from app.schemas.rent_to_own_lead import (
    RentToOwnLeadResponse,
    RentToOwnLeadListResponse,
    RentToOwnLeadUpdate,
    RentToOwnLeadCreate,
    LEAD_STATUS,
)

router = APIRouter()


def _ensure_lead_access(lead_owner_email: Optional[str], current_user: User):
    """Permite acceso si es admin o si el lead está asignado al agente (o sin asignar)."""
    if current_user.role == "admin":
        return
    if lead_owner_email and lead_owner_email != current_user.email:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para este lead",
        )


@router.get(
    "/",
    response_model=RentToOwnLeadListResponse,
    summary="Listar leads (agente/admin)",
)
def list_leads(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, description=str(LEAD_STATUS)),
    search: Optional[str] = Query(None, min_length=2),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    if status_filter and status_filter not in LEAD_STATUS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Estado inválido. Opciones: {LEAD_STATUS}",
        )

    skip = (page - 1) * page_size
    leads, total = get_leads(
        db,
        skip=skip,
        limit=page_size,
        status=status_filter,
        search=search,
        assigned_to=current_user.email,
        is_admin=current_user.role == "admin",
    )
    total_pages = (total + page_size - 1) // page_size

    return RentToOwnLeadListResponse(
        items=[RentToOwnLeadResponse.model_validate(l) for l in leads],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get(
    "/{lead_id}",
    response_model=RentToOwnLeadResponse,
    summary="Detalle de lead",
)
def get_lead_detail(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    lead = get_lead(db, lead_id)
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead no encontrado",
        )
    _ensure_lead_access(lead.assigned_to, current_user)
    return RentToOwnLeadResponse.model_validate(lead)


@router.patch(
    "/{lead_id}",
    response_model=RentToOwnLeadResponse,
    summary="Actualizar lead (estado/notas/asignación)",
)
def update_lead_endpoint(
    lead_id: int,
    lead_in: RentToOwnLeadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    lead = get_lead(db, lead_id)
    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead no encontrado",
        )

    _ensure_lead_access(lead.assigned_to, current_user)

    # Solo admin puede reasignar; agentes solo si se reasignan a sí mismos o dejan None
    if lead_in.assigned_to and lead_in.assigned_to != current_user.email and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo un admin puede reasignar a otro agente",
        )

    updated = update_lead(db, lead, lead_in)
    return RentToOwnLeadResponse.model_validate(updated)


@router.post(
    "/",
    response_model=RentToOwnLeadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear lead (solo admin por ahora)",
)
def create_lead_endpoint(
    lead_in: RentToOwnLeadCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    # Solo admin crea manualmente; los leads web se crean en sus propios flujos.
    lead = create_lead(db, lead_in)
    return RentToOwnLeadResponse.model_validate(lead)

