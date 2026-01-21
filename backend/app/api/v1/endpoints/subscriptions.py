"""
Subscriptions Endpoints

Suscripción por m² a propiedades.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_active_user, get_current_admin
from app.models.property import Property
from app.models.user import User
from app.schemas.subscription import SubscriptionCreate, SubscriptionResponse, SubscriptionListResponse, SUBSCRIPTION_STATUS
from app.crud.subscription import (
    create_subscription,
    get_user_subscriptions,
    update_subscription_status,
)
from app.crud.property import get_property

router = APIRouter()


@router.post(
    "",
    response_model=SubscriptionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear suscripción (user)",
)
def create_subscription_endpoint(
    sub_in: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    prop = get_property(db, sub_in.property_id)
    if not prop:
        raise HTTPException(status_code=404, detail="Propiedad no encontrada")

    # Validación básica: si la propiedad permite suscripción y m² mínimo
    if not prop.is_subscription_available:
        raise HTTPException(status_code=400, detail="La propiedad no está disponible para suscripción")
    if prop.min_subscription_sqm and sub_in.square_meters < prop.min_subscription_sqm:
        raise HTTPException(
            status_code=400,
            detail=f"Suscripción mínima: {prop.min_subscription_sqm} m²",
        )
    if prop.subscription_price_per_sqm and sub_in.price_per_sqm < float(prop.subscription_price_per_sqm):
        raise HTTPException(
            status_code=400,
            detail=f"Precio por m² debe ser >= {prop.subscription_price_per_sqm}",
        )

    sub = create_subscription(db, current_user.id, sub_in)
    return SubscriptionResponse.model_validate(sub)


@router.get(
    "/my",
    response_model=SubscriptionListResponse,
    summary="Mis suscripciones",
)
def list_my_subscriptions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    skip = (page - 1) * page_size
    items, total = get_user_subscriptions(db, current_user.id, skip=skip, limit=page_size)
    total_pages = (total + page_size - 1) // page_size
    return SubscriptionListResponse(
        items=[SubscriptionResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.patch(
    "/{subscription_id}/status",
    response_model=SubscriptionResponse,
    summary="Cambiar estado (admin)",
)
def change_subscription_status(
    subscription_id: int,
    new_status: str = Query(..., description=str(SUBSCRIPTION_STATUS)),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    if new_status not in SUBSCRIPTION_STATUS:
        raise HTTPException(status_code=400, detail=f"Estado inválido. Opciones: {SUBSCRIPTION_STATUS}")

    updated = update_subscription_status(db, subscription_id, new_status)
    if not updated:
        raise HTTPException(status_code=404, detail="Suscripción no encontrada")

    return SubscriptionResponse.model_validate(updated)

