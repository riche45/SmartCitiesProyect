"""
Zone Rental Prices Endpoints

Endpoints para gestionar precios de alquiler tradicional por zona.
Solo accesible para administradores.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from decimal import Decimal

from app.api.deps import get_db, get_current_active_user
from app.models.user import User
from app.schemas.zone_rental_price import (
    ZoneRentalPriceCreate,
    ZoneRentalPriceUpdate,
    ZoneRentalPriceResponse,
    ZoneRentalPriceListResponse,
)
from app.crud import zone_rental_price as crud

router = APIRouter()


@router.post(
    "",
    response_model=ZoneRentalPriceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear precio de zona"
)
def create_zone_rental_price(
    zone_in: ZoneRentalPriceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Crear un nuevo precio de alquiler por zona.
    Solo administradores pueden crear precios.
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Solo administradores pueden gestionar precios de zona"
        )
    
    # Verificar que no exista ya una zona con la misma clave o nombre
    existing_by_key = crud.get_zone_rental_price_by_key(db, zone_in.zone_key)
    if existing_by_key:
        raise HTTPException(
            status_code=400,
            detail=f"Ya existe una zona con la clave '{zone_in.zone_key}'"
        )
    
    existing_by_name = crud.get_zone_rental_price_by_name(db, zone_in.zone_name)
    if existing_by_name:
        raise HTTPException(
            status_code=400,
            detail=f"Ya existe una zona con el nombre '{zone_in.zone_name}'"
        )
    
    db_zone = crud.create_zone_rental_price(db, zone_in)
    return ZoneRentalPriceResponse.model_validate(db_zone)


@router.get(
    "",
    response_model=ZoneRentalPriceListResponse,
    summary="Listar precios de zona"
)
def list_zone_rental_prices(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    include_inactive: bool = Query(False, description="Incluir precios inactivos"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Listar todos los precios de zona.
    Solo administradores pueden ver todos los precios.
    Usuarios normales solo ven precios activos.
    """
    if current_user.role != "admin":
        include_inactive = False  # Forzar solo activos para no-admins
    
    items = crud.get_all_zone_rental_prices(db, skip, limit, include_inactive)
    total = crud.count_zone_rental_prices(db, include_inactive)
    
    return ZoneRentalPriceListResponse(
        items=[ZoneRentalPriceResponse.model_validate(item) for item in items],
        total=total
    )


@router.get(
    "/{zone_id}",
    response_model=ZoneRentalPriceResponse,
    summary="Obtener precio de zona"
)
def get_zone_rental_price(
    zone_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Obtener un precio de zona específico"""
    db_zone = crud.get_zone_rental_price(db, zone_id)
    if not db_zone:
        raise HTTPException(status_code=404, detail="Precio de zona no encontrado")
    
    # Solo admins pueden ver precios inactivos
    if not db_zone.is_active and current_user.role != "admin":
        raise HTTPException(status_code=404, detail="Precio de zona no encontrado")
    
    return ZoneRentalPriceResponse.model_validate(db_zone)


@router.get(
    "/suggest/{city}",
    summary="Obtener precio sugerido para una ciudad"
)
def get_suggested_price(
    city: str,
    db: Session = Depends(get_db),
):
    """
    Obtener precio sugerido de alquiler tradicional para una ciudad.
    Endpoint público (sin autenticación) para uso en creación de propiedades.
    """
    price = crud.get_suggested_price_for_city(db, city)
    
    if price:
        return {
            "city": city,
            "suggested_price_per_sqm": float(price),
            "found": True
        }
    
    return {
        "city": city,
        "suggested_price_per_sqm": None,
        "found": False,
        "message": "No se encontró precio configurado para esta ciudad"
    }


@router.patch(
    "/{zone_id}",
    response_model=ZoneRentalPriceResponse,
    summary="Actualizar precio de zona"
)
def update_zone_rental_price(
    zone_id: int,
    zone_update: ZoneRentalPriceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Actualizar un precio de zona.
    Solo administradores pueden actualizar precios.
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Solo administradores pueden actualizar precios de zona"
        )
    
    # Verificar que no exista otra zona con la misma clave/nombre si se está actualizando
    if zone_update.zone_key:
        existing = crud.get_zone_rental_price_by_key(db, zone_update.zone_key)
        if existing and existing.id != zone_id:
            raise HTTPException(
                status_code=400,
                detail=f"Ya existe una zona con la clave '{zone_update.zone_key}'"
            )
    
    if zone_update.zone_name:
        existing = crud.get_zone_rental_price_by_name(db, zone_update.zone_name)
        if existing and existing.id != zone_id:
            raise HTTPException(
                status_code=400,
                detail=f"Ya existe una zona con el nombre '{zone_update.zone_name}'"
            )
    
    updated_zone = crud.update_zone_rental_price(db, zone_id, zone_update)
    if not updated_zone:
        raise HTTPException(status_code=404, detail="Precio de zona no encontrado")
    
    return ZoneRentalPriceResponse.model_validate(updated_zone)


@router.delete(
    "/{zone_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Eliminar precio de zona"
)
def delete_zone_rental_price(
    zone_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Eliminar un precio de zona.
    Solo administradores pueden eliminar precios.
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Solo administradores pueden eliminar precios de zona"
        )
    
    success = crud.delete_zone_rental_price(db, zone_id)
    if not success:
        raise HTTPException(status_code=404, detail="Precio de zona no encontrado")
    
    return None

