"""
Zone Rental Price CRUD Operations

Operaciones de base de datos para precios de alquiler por zona.
"""

from typing import Optional, List
from decimal import Decimal
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.zone_rental_price import ZoneRentalPrice
from app.schemas.zone_rental_price import ZoneRentalPriceCreate, ZoneRentalPriceUpdate


def get_zone_rental_price(db: Session, zone_id: int) -> Optional[ZoneRentalPrice]:
    """Obtener un precio de zona por ID"""
    return db.query(ZoneRentalPrice).filter(ZoneRentalPrice.id == zone_id).first()


def get_zone_rental_price_by_key(db: Session, zone_key: str) -> Optional[ZoneRentalPrice]:
    """Obtener un precio de zona por clave (ej: 'madrid')"""
    return db.query(ZoneRentalPrice).filter(
        ZoneRentalPrice.zone_key == zone_key.lower(),
        ZoneRentalPrice.is_active == True
    ).first()


def get_zone_rental_price_by_name(db: Session, zone_name: str) -> Optional[ZoneRentalPrice]:
    """Obtener un precio de zona por nombre (ej: 'Madrid')"""
    return db.query(ZoneRentalPrice).filter(
        ZoneRentalPrice.zone_name.ilike(f"%{zone_name}%"),
        ZoneRentalPrice.is_active == True
    ).first()


def get_all_zone_rental_prices(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    include_inactive: bool = False
) -> List[ZoneRentalPrice]:
    """Obtener todos los precios de zona"""
    query = db.query(ZoneRentalPrice)
    
    if not include_inactive:
        query = query.filter(ZoneRentalPrice.is_active == True)
    
    return query.order_by(ZoneRentalPrice.zone_name).offset(skip).limit(limit).all()


def count_zone_rental_prices(db: Session, include_inactive: bool = False) -> int:
    """Contar total de precios de zona"""
    query = db.query(ZoneRentalPrice)
    if not include_inactive:
        query = query.filter(ZoneRentalPrice.is_active == True)
    return query.count()


def create_zone_rental_price(
    db: Session,
    zone_in: ZoneRentalPriceCreate
) -> ZoneRentalPrice:
    """Crear un nuevo precio de zona"""
    db_zone = ZoneRentalPrice(
        zone_name=zone_in.zone_name,
        zone_key=zone_in.zone_key.lower(),
        price_per_sqm=zone_in.price_per_sqm,
        is_active=zone_in.is_active,
        notes=zone_in.notes,
    )
    db.add(db_zone)
    db.commit()
    db.refresh(db_zone)
    return db_zone


def update_zone_rental_price(
    db: Session,
    zone_id: int,
    zone_update: ZoneRentalPriceUpdate
) -> Optional[ZoneRentalPrice]:
    """Actualizar un precio de zona"""
    db_zone = get_zone_rental_price(db, zone_id)
    if not db_zone:
        return None
    
    update_data = zone_update.model_dump(exclude_unset=True)
    
    # Si se actualiza zone_key, convertir a lowercase
    if 'zone_key' in update_data and update_data['zone_key']:
        update_data['zone_key'] = update_data['zone_key'].lower()
    
    for field, value in update_data.items():
        setattr(db_zone, field, value)
    
    db.commit()
    db.refresh(db_zone)
    return db_zone


def delete_zone_rental_price(db: Session, zone_id: int) -> bool:
    """Eliminar un precio de zona"""
    db_zone = get_zone_rental_price(db, zone_id)
    if not db_zone:
        return False
    
    db.delete(db_zone)
    db.commit()
    return True


def get_suggested_price_for_city(db: Session, city: str) -> Optional[Decimal]:
    """
    Obtener precio sugerido para una ciudad.
    Busca por nombre o clave de zona.
    """
    if not city:
        return None
    
    city_lower = city.lower()
    
    # Buscar por clave exacta
    zone = get_zone_rental_price_by_key(db, city_lower)
    if zone:
        return zone.price_per_sqm
    
    # Buscar por nombre (coincidencia parcial)
    zone = get_zone_rental_price_by_name(db, city)
    if zone:
        return zone.price_per_sqm
    
    # Si no se encuentra, retornar None (el frontend usará el default)
    return None

