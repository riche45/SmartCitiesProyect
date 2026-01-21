"""
Favorite CRUD Operations

Operaciones de base de datos para favoritos.
"""

from typing import Optional, List, Tuple
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_, desc

from app.models.favorite import Favorite
from app.models.property import Property
from app.schemas.favorite import FavoriteCreate, FavoriteUpdate, FavoriteWithProperty


# ==========================================
# Read Operations
# ==========================================

def get_favorite(db: Session, favorite_id: int) -> Optional[Favorite]:
    """Obtiene un favorito por su ID."""
    return db.query(Favorite).filter(Favorite.id == favorite_id).first()


def get_user_favorite(
    db: Session, 
    user_id: int, 
    property_id: int
) -> Optional[Favorite]:
    """
    Verifica si un usuario tiene una propiedad en favoritos.
    
    Args:
        db: Sesión de base de datos
        user_id: ID del usuario
        property_id: ID de la propiedad
        
    Returns:
        Favorite si existe, None si no
    """
    return db.query(Favorite).filter(
        and_(
            Favorite.user_id == user_id,
            Favorite.property_id == property_id
        )
    ).first()


def get_user_favorites(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 20
) -> Tuple[List[FavoriteWithProperty], int]:
    """
    Obtiene los favoritos de un usuario con info de las propiedades.
    
    Args:
        db: Sesión de base de datos
        user_id: ID del usuario
        skip: Offset para paginación
        limit: Límite de resultados
        
    Returns:
        Tuple de (lista de favoritos con propiedades, total)
    """
    # Query base con join a Property
    query = db.query(Favorite).filter(
        Favorite.user_id == user_id
    ).join(
        Property, Favorite.property_id == Property.id
    ).order_by(desc(Favorite.created_at))
    
    # Contar total
    total = query.count()
    
    # Obtener con paginación
    favorites = query.offset(skip).limit(limit).all()
    
    # Convertir a schema con info de propiedad
    result = []
    for fav in favorites:
        # Obtener la propiedad asociada
        prop = db.query(Property).filter(Property.id == fav.property_id).first()
        if prop:
            result.append(FavoriteWithProperty(
                id=fav.id,
                property_id=fav.property_id,
                notes=fav.notes,
                created_at=fav.created_at,
                property_title=prop.title,
                property_price=prop.price,
                property_listing_type=prop.listing_type,
                property_city=prop.city,
                property_main_image=prop.main_image,
                property_bedrooms=prop.bedrooms,
                property_bathrooms=prop.bathrooms,
                property_square_meters=prop.square_meters,
                property_status=prop.status,
            ))
    
    return result, total


def get_property_favorites_count(db: Session, property_id: int) -> int:
    """
    Cuenta cuántos usuarios tienen una propiedad en favoritos.
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad
        
    Returns:
        Número de favoritos
    """
    return db.query(Favorite).filter(
        Favorite.property_id == property_id
    ).count()


def check_is_favorite(
    db: Session, 
    user_id: int, 
    property_id: int
) -> Tuple[bool, Optional[int]]:
    """
    Verifica si una propiedad está en favoritos del usuario.
    
    Returns:
        Tuple de (es_favorito, favorite_id)
    """
    fav = get_user_favorite(db, user_id, property_id)
    if fav:
        return True, fav.id
    return False, None


# ==========================================
# Create Operations
# ==========================================

def create_favorite(
    db: Session,
    user_id: int,
    favorite_in: FavoriteCreate
) -> Favorite:
    """
    Agrega una propiedad a favoritos.
    
    Args:
        db: Sesión de base de datos
        user_id: ID del usuario
        favorite_in: Datos del favorito
        
    Returns:
        Favorito creado
        
    Raises:
        Ya manejado por el endpoint si ya existe
    """
    db_favorite = Favorite(
        user_id=user_id,
        property_id=favorite_in.property_id,
        notes=favorite_in.notes,
    )
    
    db.add(db_favorite)
    db.commit()
    db.refresh(db_favorite)
    
    # Actualizar contador de favoritos en la propiedad
    _update_property_favorites_count(db, favorite_in.property_id)
    
    return db_favorite


# ==========================================
# Update Operations
# ==========================================

def update_favorite(
    db: Session,
    db_favorite: Favorite,
    favorite_in: FavoriteUpdate
) -> Favorite:
    """
    Actualiza las notas de un favorito.
    
    Args:
        db: Sesión de base de datos
        db_favorite: Favorito a actualizar
        favorite_in: Nuevos datos
        
    Returns:
        Favorito actualizado
    """
    if favorite_in.notes is not None:
        db_favorite.notes = favorite_in.notes
    
    db.commit()
    db.refresh(db_favorite)
    
    return db_favorite


# ==========================================
# Delete Operations
# ==========================================

def delete_favorite(db: Session, favorite_id: int) -> bool:
    """
    Elimina un favorito por ID.
    
    Args:
        db: Sesión de base de datos
        favorite_id: ID del favorito
        
    Returns:
        True si se eliminó, False si no existía
    """
    fav = get_favorite(db, favorite_id)
    if not fav:
        return False
    
    property_id = fav.property_id
    
    db.delete(fav)
    db.commit()
    
    # Actualizar contador de favoritos en la propiedad
    _update_property_favorites_count(db, property_id)
    
    return True


def delete_user_favorite(
    db: Session, 
    user_id: int, 
    property_id: int
) -> bool:
    """
    Elimina un favorito por user_id y property_id.
    
    Útil para el endpoint de toggle.
    
    Returns:
        True si se eliminó, False si no existía
    """
    fav = get_user_favorite(db, user_id, property_id)
    if not fav:
        return False
    
    db.delete(fav)
    db.commit()
    
    # Actualizar contador de favoritos en la propiedad
    _update_property_favorites_count(db, property_id)
    
    return True


# ==========================================
# Helper Functions
# ==========================================

def _update_property_favorites_count(db: Session, property_id: int):
    """
    Actualiza el contador de favoritos de una propiedad.
    
    Se llama automáticamente al agregar o eliminar favoritos.
    """
    count = get_property_favorites_count(db, property_id)
    db.query(Property).filter(Property.id == property_id).update(
        {Property.favorites_count: count}
    )
    db.commit()


