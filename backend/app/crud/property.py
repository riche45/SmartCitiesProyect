"""
Property CRUD Operations

Operaciones de base de datos para propiedades.

Incluye:
- Crear, leer, actualizar, eliminar
- Búsqueda con filtros avanzados
- Paginación
- Incremento de vistas
"""

from typing import Optional, List, Tuple
from decimal import Decimal
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc, func
from slugify import slugify

from app.models.property import Property
from app.models.user import User
from app.schemas.property import PropertyCreate, PropertyUpdate, PropertyFilter


# ==========================================
# Helper Functions
# ==========================================

def generate_unique_slug(db: Session, title: str) -> str:
    """
    Genera un slug único para la propiedad.
    
    Si el slug ya existe, añade un número al final.
    Ejemplo: "apartamento-centro" → "apartamento-centro-2"
    """
    base_slug = slugify(title, max_length=200)
    slug = base_slug
    counter = 1
    
    while db.query(Property).filter(Property.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1
    
    return slug


# ==========================================
# Read Operations
# ==========================================

def get_property(db: Session, property_id: int) -> Optional[Property]:
    """
    Obtiene una propiedad por su ID.
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad
        
    Returns:
        Property si existe, None si no
    """
    return db.query(Property).filter(Property.id == property_id).first()


def get_property_by_slug(db: Session, slug: str) -> Optional[Property]:
    """
    Obtiene una propiedad por su slug.
    
    Args:
        db: Sesión de base de datos
        slug: Slug URL-friendly de la propiedad
        
    Returns:
        Property si existe, None si no
    """
    return db.query(Property).filter(Property.slug == slug).first()


def get_properties(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    filters: Optional[PropertyFilter] = None
) -> Tuple[List[Property], int]:
    """
    Obtiene lista de propiedades con filtros y paginación.
    
    Args:
        db: Sesión de base de datos
        skip: Registros a saltar (offset)
        limit: Máximo de registros
        filters: Filtros de búsqueda
        
    Returns:
        Tuple de (lista de propiedades, total de resultados)
    """
    query = db.query(Property)
    
    # Solo propiedades activas por defecto
    query = query.filter(Property.status == "active")
    
    if filters:
        # Tipo de listado
        if filters.listing_type:
            query = query.filter(Property.listing_type == filters.listing_type)
        
        # Tipo de propiedad
        if filters.property_type:
            query = query.filter(Property.property_type == filters.property_type)
        
        # Rango de precios
        if filters.min_price is not None:
            query = query.filter(Property.price >= filters.min_price)
        if filters.max_price is not None:
            query = query.filter(Property.price <= filters.max_price)
        
        # Habitaciones
        if filters.min_bedrooms is not None:
            query = query.filter(Property.bedrooms >= filters.min_bedrooms)
        if filters.max_bedrooms is not None:
            query = query.filter(Property.bedrooms <= filters.max_bedrooms)
        
        # Baños
        if filters.min_bathrooms is not None:
            query = query.filter(Property.bathrooms >= filters.min_bathrooms)
        if filters.max_bathrooms is not None:
            query = query.filter(Property.bathrooms <= filters.max_bathrooms)
        
        # Metros cuadrados
        if filters.min_sqm is not None:
            query = query.filter(Property.square_meters >= filters.min_sqm)
        if filters.max_sqm is not None:
            query = query.filter(Property.square_meters <= filters.max_sqm)
        
        # Ubicación
        if filters.city:
            query = query.filter(Property.city.ilike(f"%{filters.city}%"))
        if filters.neighborhood:
            query = query.filter(Property.neighborhood.ilike(f"%{filters.neighborhood}%"))
        
        # Amenities (búsqueda en JSON)
        if filters.has_elevator is not None:
            query = query.filter(
                Property.amenities['has_elevator'].astext.cast(bool) == filters.has_elevator
            )
        if filters.has_parking is not None:
            query = query.filter(
                Property.amenities['has_parking'].astext.cast(bool) == filters.has_parking
            )
        if filters.has_pool is not None:
            query = query.filter(
                Property.amenities['has_pool'].astext.cast(bool) == filters.has_pool
            )
        if filters.has_terrace is not None:
            query = query.filter(
                Property.amenities['has_terrace'].astext.cast(bool) == filters.has_terrace
            )
        if filters.is_furnished is not None:
            query = query.filter(
                Property.amenities['is_furnished'].astext.cast(bool) == filters.is_furnished
            )
        if filters.pets_allowed is not None:
            query = query.filter(
                Property.amenities['pets_allowed'].astext.cast(bool) == filters.pets_allowed
            )
        
        # Suscripción
        if filters.is_subscription_available is not None:
            query = query.filter(
                Property.is_subscription_available == filters.is_subscription_available
            )
        
        # Destacadas
        if filters.is_featured is not None:
            query = query.filter(Property.is_featured == filters.is_featured)
        
        # Ordenamiento
        sort_column = getattr(Property, filters.sort_by or "created_at", Property.created_at)
        if filters.sort_order == "asc":
            query = query.order_by(asc(sort_column))
        else:
            query = query.order_by(desc(sort_column))
    else:
        # Orden por defecto: más recientes primero
        query = query.order_by(desc(Property.created_at))
    
    # Total antes de paginación
    total = query.count()
    
    # Aplicar paginación
    properties = query.offset(skip).limit(limit).all()
    
    return properties, total


def get_user_properties(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 20,
    include_inactive: bool = False
) -> Tuple[List[Property], int]:
    """
    Obtiene las propiedades de un usuario específico.
    
    Args:
        db: Sesión de base de datos
        user_id: ID del usuario (propietario/agente)
        skip: Offset para paginación
        limit: Límite de resultados
        include_inactive: Si incluir propiedades no activas
        
    Returns:
        Tuple de (lista de propiedades, total)
    """
    query = db.query(Property).filter(Property.owner_id == user_id)
    
    if not include_inactive:
        query = query.filter(Property.status == "active")
    
    query = query.order_by(desc(Property.created_at))
    
    total = query.count()
    properties = query.offset(skip).limit(limit).all()
    
    return properties, total


def get_featured_properties(db: Session, limit: int = 6) -> List[Property]:
    """
    Obtiene propiedades destacadas.
    
    Args:
        db: Sesión de base de datos
        limit: Máximo de propiedades a retornar
        
    Returns:
        Lista de propiedades destacadas
    """
    return db.query(Property).filter(
        Property.is_featured == True,
        Property.status == "active"
    ).order_by(desc(Property.created_at)).limit(limit).all()


def get_similar_properties(
    db: Session,
    property_id: int,
    limit: int = 4
) -> List[Property]:
    """
    Obtiene propiedades similares a una dada.
    
    Criterios de similitud:
    - Misma ciudad
    - Mismo tipo de propiedad
    - Mismo tipo de listado
    - Rango de precio similar (±30%)
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad de referencia
        limit: Máximo de propiedades similares
        
    Returns:
        Lista de propiedades similares
    """
    # Obtener la propiedad de referencia
    prop = get_property(db, property_id)
    if not prop:
        return []
    
    # Calcular rango de precio (±30%)
    price = float(prop.price)
    min_price = price * 0.7
    max_price = price * 1.3
    
    return db.query(Property).filter(
        Property.id != property_id,
        Property.status == "active",
        Property.city == prop.city,
        Property.property_type == prop.property_type,
        Property.listing_type == prop.listing_type,
        Property.price.between(min_price, max_price)
    ).order_by(func.random()).limit(limit).all()


# ==========================================
# Create Operations
# ==========================================

def create_property(
    db: Session,
    property_in: PropertyCreate,
    owner_id: int
) -> Property:
    """
    Crea una nueva propiedad.
    
    Args:
        db: Sesión de base de datos
        property_in: Datos de la propiedad (schema Pydantic)
        owner_id: ID del usuario propietario/agente
        
    Returns:
        Propiedad creada
        
    Proceso:
    1. Genera slug único
    2. Calcula precio por m² si aplica
    3. Crea el objeto Property
    4. Guarda en base de datos
    """
    # Generar slug único
    slug = generate_unique_slug(db, property_in.title)
    
    # Calcular precio por m²
    price_per_sqm = None
    if property_in.square_meters and property_in.square_meters > 0:
        price_per_sqm = float(property_in.price) / property_in.square_meters
    
    # Crear objeto Property
    db_property = Property(
        # Información básica
        title=property_in.title,
        slug=slug,
        description=property_in.description,
        
        # Precios
        price=property_in.price,
        price_per_sqm=price_per_sqm,
        listing_type=property_in.listing_type,
        property_type=property_in.property_type,
        
        # Características
        bedrooms=property_in.bedrooms,
        bathrooms=property_in.bathrooms,
        square_meters=property_in.square_meters,
        floor_number=property_in.floor_number,
        total_floors=property_in.total_floors,
        year_built=property_in.year_built,
        condition=property_in.condition,
        energy_rating=property_in.energy_rating,
        
        # Ubicación
        address=property_in.address,
        city=property_in.city,
        neighborhood=property_in.neighborhood,
        district=property_in.district,
        postal_code=property_in.postal_code,
        country=property_in.country,
        latitude=property_in.latitude,
        longitude=property_in.longitude,
        
        # Imágenes
        images=property_in.images or [],
        main_image=property_in.main_image,
        virtual_tour_url=property_in.virtual_tour_url,
        video_url=property_in.video_url,
        
        # Amenities
        amenities=property_in.amenities or {},
        
        # Suscripción
        is_subscription_available=property_in.is_subscription_available,
        min_subscription_sqm=property_in.min_subscription_sqm,
        subscription_price_per_sqm=property_in.subscription_price_per_sqm,
        
        # Estado
        status="active",  # Activo por defecto
        is_featured=False,
        is_verified=False,
        views_count=0,
        favorites_count=0,
        
        # Owner
        owner_id=owner_id,
        
        # Timestamps
        published_at=datetime.utcnow()
    )
    
    db.add(db_property)
    db.commit()
    db.refresh(db_property)
    
    return db_property


# ==========================================
# Update Operations
# ==========================================

def update_property(
    db: Session,
    db_property: Property,
    property_in: PropertyUpdate
) -> Property:
    """
    Actualiza una propiedad existente.
    
    Args:
        db: Sesión de base de datos
        db_property: Propiedad a actualizar (objeto SQLAlchemy)
        property_in: Datos nuevos (schema Pydantic)
        
    Returns:
        Propiedad actualizada
    """
    # Obtener datos como diccionario, excluyendo valores None
    update_data = property_in.model_dump(exclude_unset=True)
    
    # Si se actualiza el título, regenerar slug
    if "title" in update_data and update_data["title"] != db_property.title:
        update_data["slug"] = generate_unique_slug(db, update_data["title"])
    
    # Recalcular precio por m² si cambia precio o metros
    if "price" in update_data or "square_meters" in update_data:
        price = update_data.get("price", db_property.price)
        sqm = update_data.get("square_meters", db_property.square_meters)
        if sqm and sqm > 0:
            update_data["price_per_sqm"] = float(price) / sqm
    
    # Actualizar cada campo
    for field, value in update_data.items():
        setattr(db_property, field, value)
    
    db.commit()
    db.refresh(db_property)
    
    return db_property


def increment_views(db: Session, property_id: int) -> bool:
    """
    Incrementa el contador de vistas de una propiedad.
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad
        
    Returns:
        True si se incrementó, False si no existe
    """
    result = db.query(Property).filter(Property.id == property_id).update(
        {Property.views_count: Property.views_count + 1}
    )
    db.commit()
    return result > 0


def toggle_featured(db: Session, property_id: int) -> Optional[Property]:
    """
    Cambia el estado de destacado de una propiedad.
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad
        
    Returns:
        Propiedad actualizada o None si no existe
    """
    prop = get_property(db, property_id)
    if not prop:
        return None
    
    prop.is_featured = not prop.is_featured
    db.commit()
    db.refresh(prop)
    return prop


# ==========================================
# Delete Operations
# ==========================================

def delete_property(db: Session, property_id: int) -> bool:
    """
    Elimina una propiedad.
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad a eliminar
        
    Returns:
        True si se eliminó, False si no existía
    """
    prop = get_property(db, property_id)
    if not prop:
        return False
    
    db.delete(prop)
    db.commit()
    return True


def change_status(
    db: Session,
    property_id: int,
    new_status: str
) -> Optional[Property]:
    """
    Cambia el estado de una propiedad.
    
    Estados válidos: draft, pending, active, sold, rented, paused
    
    Args:
        db: Sesión de base de datos
        property_id: ID de la propiedad
        new_status: Nuevo estado
        
    Returns:
        Propiedad actualizada o None si no existe
    """
    prop = get_property(db, property_id)
    if not prop:
        return None
    
    prop.status = new_status
    
    # Si se marca como vendida/alquilada, registrar fecha
    if new_status in ["sold", "rented"]:
        prop.sold_at = datetime.utcnow()
    
    db.commit()
    db.refresh(prop)
    return prop


# ==========================================
# Search Operations
# ==========================================

def search_properties(
    db: Session,
    query_text: str,
    skip: int = 0,
    limit: int = 20
) -> Tuple[List[Property], int]:
    """
    Búsqueda de texto en propiedades.
    
    Busca en: título, descripción, dirección, ciudad, barrio
    
    Args:
        db: Sesión de base de datos
        query_text: Texto a buscar
        skip: Offset para paginación
        limit: Límite de resultados
        
    Returns:
        Tuple de (lista de propiedades, total)
    """
    search_pattern = f"%{query_text}%"
    
    query = db.query(Property).filter(
        Property.status == "active",
        or_(
            Property.title.ilike(search_pattern),
            Property.description.ilike(search_pattern),
            Property.address.ilike(search_pattern),
            Property.city.ilike(search_pattern),
            Property.neighborhood.ilike(search_pattern)
        )
    ).order_by(desc(Property.created_at))
    
    total = query.count()
    properties = query.offset(skip).limit(limit).all()
    
    return properties, total


