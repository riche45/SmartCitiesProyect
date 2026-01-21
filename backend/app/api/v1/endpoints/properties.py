"""
Property Endpoints

Endpoints para CRUD de propiedades inmobiliarias.

Endpoints:
- GET    /properties           → Listar propiedades (con filtros)
- GET    /properties/featured  → Propiedades destacadas
- GET    /properties/search    → Búsqueda por texto
- GET    /properties/{id}      → Detalle de propiedad
- GET    /properties/slug/{s}  → Detalle por slug
- GET    /properties/{id}/similar → Propiedades similares
- POST   /properties           → Crear propiedad (agentes)
- PUT    /properties/{id}      → Actualizar propiedad
- DELETE /properties/{id}      → Eliminar propiedad
- POST   /properties/{id}/view → Registrar vista
- POST   /properties/{id}/status → Cambiar estado
- GET    /properties/my        → Mis propiedades (agente)
"""

from typing import Optional, List
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.api.deps import (
    get_db,
    get_current_user,
    get_current_active_user,
    get_current_agent,
    get_current_admin,
    get_optional_current_user,
)
from app.crud.property import (
    get_property,
    get_property_by_slug,
    get_properties,
    get_user_properties,
    get_featured_properties,
    get_similar_properties,
    create_property,
    update_property,
    delete_property,
    increment_views,
    toggle_featured,
    change_status,
    search_properties,
)
from app.models.user import User
from app.models.property import Property
from app.schemas.property import (
    PropertyCreate,
    PropertyUpdate,
    PropertyResponse,
    PropertyListItem,
    PropertyListResponse,
    PropertyFilter,
    PROPERTY_STATUS,
)


router = APIRouter()


# ==========================================
# Public Endpoints (no requieren auth)
# ==========================================

@router.get(
    "/",
    response_model=PropertyListResponse,
    summary="Listar propiedades",
)
def list_properties(
    # Paginación
    page: int = Query(1, ge=1, description="Número de página"),
    page_size: int = Query(20, ge=1, le=100, description="Propiedades por página"),
    
    # Filtros básicos
    listing_type: Optional[str] = Query(None, description="sale, rent, subscription, rent_to_own"),
    property_type: Optional[str] = Query(None, description="apartment, house, etc."),
    
    # Filtros de precio
    min_price: Optional[Decimal] = Query(None, ge=0, description="Precio mínimo"),
    max_price: Optional[Decimal] = Query(None, ge=0, description="Precio máximo"),
    
    # Filtros de características
    min_bedrooms: Optional[int] = Query(None, ge=0, description="Habitaciones mínimas"),
    max_bedrooms: Optional[int] = Query(None, ge=0, description="Habitaciones máximas"),
    min_bathrooms: Optional[float] = Query(None, ge=0, description="Baños mínimos"),
    min_sqm: Optional[float] = Query(None, ge=0, description="Metros² mínimos"),
    max_sqm: Optional[float] = Query(None, ge=0, description="Metros² máximos"),
    
    # Filtros de ubicación
    city: Optional[str] = Query(None, description="Ciudad"),
    neighborhood: Optional[str] = Query(None, description="Barrio"),
    
    # Filtros de amenities
    has_elevator: Optional[bool] = Query(None, description="Tiene ascensor"),
    has_parking: Optional[bool] = Query(None, description="Tiene parking"),
    has_pool: Optional[bool] = Query(None, description="Tiene piscina"),
    has_terrace: Optional[bool] = Query(None, description="Tiene terraza"),
    is_furnished: Optional[bool] = Query(None, description="Amueblado"),
    pets_allowed: Optional[bool] = Query(None, description="Permite mascotas"),
    
    # Otros filtros
    is_subscription_available: Optional[bool] = Query(None, description="Suscripción disponible"),
    is_featured: Optional[bool] = Query(None, description="Solo destacadas"),
    
    # Ordenamiento
    sort_by: Optional[str] = Query("created_at", description="Ordenar por: price, created_at, square_meters"),
    sort_order: Optional[str] = Query("desc", description="Orden: asc o desc"),
    
    db: Session = Depends(get_db),
):
    """
    Lista propiedades con filtros avanzados y paginación.
    
    **No requiere autenticación** (endpoint público).
    
    **Filtros disponibles:**
    - Tipo: listing_type (sale/rent/subscription), property_type
    - Precio: min_price, max_price
    - Características: bedrooms, bathrooms, square_meters
    - Ubicación: city, neighborhood
    - Amenities: elevator, parking, pool, terrace, furnished, pets
    - Otros: is_featured, is_subscription_available
    
    **Paginación:**
    - page: Número de página (desde 1)
    - page_size: Resultados por página (máx 100)
    
    **Ordenamiento:**
    - sort_by: price, created_at, square_meters
    - sort_order: asc o desc
    
    **Ejemplo:**
    ```
    GET /properties?city=Madrid&min_bedrooms=2&max_price=300000&listing_type=sale
    ```
    """
    # Construir filtros
    filters = PropertyFilter(
        listing_type=listing_type,
        property_type=property_type,
        min_price=min_price,
        max_price=max_price,
        min_bedrooms=min_bedrooms,
        max_bedrooms=max_bedrooms,
        min_bathrooms=min_bathrooms,
        min_sqm=min_sqm,
        max_sqm=max_sqm,
        city=city,
        neighborhood=neighborhood,
        has_elevator=has_elevator,
        has_parking=has_parking,
        has_pool=has_pool,
        has_terrace=has_terrace,
        is_furnished=is_furnished,
        pets_allowed=pets_allowed,
        is_subscription_available=is_subscription_available,
        is_featured=is_featured,
        sort_by=sort_by,
        sort_order=sort_order,
    )
    
    # Calcular offset
    skip = (page - 1) * page_size
    
    # Obtener propiedades
    properties, total = get_properties(db, skip=skip, limit=page_size, filters=filters)
    
    # Calcular total de páginas
    total_pages = (total + page_size - 1) // page_size
    
    return PropertyListResponse(
        items=[PropertyListItem.model_validate(p) for p in properties],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get(
    "/featured",
    response_model=List[PropertyListItem],
    summary="Propiedades destacadas",
)
def list_featured_properties(
    limit: int = Query(6, ge=1, le=20, description="Máximo de propiedades"),
    db: Session = Depends(get_db),
):
    """
    Obtiene las propiedades destacadas.
    
    Ideal para mostrar en la página principal.
    """
    properties = get_featured_properties(db, limit=limit)
    return [PropertyListItem.model_validate(p) for p in properties]


@router.get(
    "/search",
    response_model=PropertyListResponse,
    summary="Buscar propiedades",
)
def search(
    q: str = Query(..., min_length=2, description="Texto a buscar"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """
    Búsqueda de texto en propiedades.
    
    Busca en: título, descripción, dirección, ciudad, barrio.
    
    **Ejemplo:**
    ```
    GET /properties/search?q=centro histórico
    ```
    """
    skip = (page - 1) * page_size
    properties, total = search_properties(db, query_text=q, skip=skip, limit=page_size)
    total_pages = (total + page_size - 1) // page_size
    
    return PropertyListResponse(
        items=[PropertyListItem.model_validate(p) for p in properties],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get(
    "/my",
    response_model=PropertyListResponse,
    summary="Mis propiedades (agente)",
)
def list_my_properties(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    include_inactive: bool = Query(False, description="Incluir propiedades no activas"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Lista las propiedades del agente autenticado.
    
    **Requiere:** Rol de agente o admin.
    
    **Parámetros:**
    - include_inactive: Si true, incluye propiedades draft, paused, etc.
    """
    skip = (page - 1) * page_size
    properties, total = get_user_properties(
        db, 
        user_id=current_user.id, 
        skip=skip, 
        limit=page_size,
        include_inactive=include_inactive
    )
    total_pages = (total + page_size - 1) // page_size
    
    return PropertyListResponse(
        items=[PropertyListItem.model_validate(p) for p in properties],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get(
    "/{property_id}",
    response_model=PropertyResponse,
    summary="Detalle de propiedad",
)
def get_property_detail(
    property_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_current_user),
):
    """
    Obtiene el detalle completo de una propiedad.
    
    **No requiere autenticación** (endpoint público).
    
    Si el usuario está autenticado, se pueden mostrar datos adicionales
    como si la propiedad está en favoritos.
    """
    prop = get_property(db, property_id)
    
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    # Solo mostrar propiedades activas públicamente
    # (a menos que sea el propietario o admin)
    if prop.status != "active":
        if not current_user or (
            current_user.id != prop.owner_id and 
            current_user.role != "admin"
        ):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Propiedad no encontrada"
            )
    
    return PropertyResponse.model_validate(prop)


@router.get(
    "/slug/{slug}",
    response_model=PropertyResponse,
    summary="Detalle por slug",
)
def get_property_by_slug_endpoint(
    slug: str,
    db: Session = Depends(get_db),
):
    """
    Obtiene una propiedad por su slug URL-friendly.
    
    Útil para URLs SEO-friendly como:
    `/properties/slug/apartamento-centro-madrid`
    """
    prop = get_property_by_slug(db, slug)
    
    if not prop or prop.status != "active":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    return PropertyResponse.model_validate(prop)


@router.get(
    "/{property_id}/similar",
    response_model=List[PropertyListItem],
    summary="Propiedades similares",
)
def get_similar(
    property_id: int,
    limit: int = Query(4, ge=1, le=10),
    db: Session = Depends(get_db),
):
    """
    Obtiene propiedades similares a una dada.
    
    Criterios de similitud:
    - Misma ciudad
    - Mismo tipo de propiedad
    - Mismo tipo de listado
    - Rango de precio similar (±30%)
    """
    properties = get_similar_properties(db, property_id, limit=limit)
    return [PropertyListItem.model_validate(p) for p in properties]


# ==========================================
# Protected Endpoints (requieren auth)
# ==========================================

@router.post(
    "/",
    response_model=PropertyResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear propiedad",
)
def create_new_property(
    property_in: PropertyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Crea una nueva propiedad.
    
    **Requiere:** Rol de agente o admin.
    
    **Proceso:**
    1. Valida los datos de entrada
    2. Genera slug único desde el título
    3. Calcula precio por m² si aplica
    4. Crea la propiedad con status "active"
    5. Retorna la propiedad creada
    
    **Campos requeridos:**
    - title
    - price
    - listing_type
    - property_type
    - city
    
    **Ejemplo request:**
    ```json
    {
        "title": "Apartamento moderno en el centro",
        "description": "Hermoso apartamento recién reformado...",
        "price": 250000,
        "listing_type": "sale",
        "property_type": "apartment",
        "bedrooms": 2,
        "bathrooms": 1,
        "square_meters": 75,
        "city": "Madrid",
        "neighborhood": "Centro",
        "images": ["https://..."],
        "amenities": {
            "has_elevator": true,
            "has_air_conditioning": true
        }
    }
    ```
    """
    prop = create_property(db, property_in, owner_id=current_user.id)
    return PropertyResponse.model_validate(prop)


def _ensure_owner_or_admin(prop: Property, user: User):
    """Valida que el usuario sea el owner o admin."""
    if prop.owner_id != user.id and user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para modificar esta propiedad"
        )


@router.put(
    "/{property_id}",
    response_model=PropertyResponse,
    summary="Actualizar propiedad",
)
def update_existing_property(
    property_id: int,
    property_in: PropertyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Actualiza una propiedad existente.
    
    **Requiere:** Ser el propietario o admin.
    
    Solo se actualizan los campos enviados.
    Los campos no incluidos mantienen su valor anterior.
    
    **Ejemplo:**
    ```json
    {
        "price": 240000,
        "description": "Nueva descripción actualizada"
    }
    ```
    """
    prop = get_property(db, property_id)
    
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    _ensure_owner_or_admin(prop, current_user)
    
    updated_prop = update_property(db, prop, property_in)
    return PropertyResponse.model_validate(updated_prop)


@router.delete(
    "/{property_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Eliminar propiedad",
)
def delete_existing_property(
    property_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Elimina una propiedad.
    
    **Requiere:** Ser el propietario o admin.
    
    **Nota:** Esta acción es permanente.
    Considera usar el endpoint de cambio de status para "pausar" en su lugar.
    """
    prop = get_property(db, property_id)
    
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    _ensure_owner_or_admin(prop, current_user)
    
    delete_property(db, property_id)
    return None


@router.post(
    "/{property_id}/view",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Registrar vista",
)
def register_view(
    property_id: int,
    db: Session = Depends(get_db),
):
    """
    Registra una vista en la propiedad.
    
    **No requiere autenticación.**
    
    El frontend debe llamar este endpoint cuando un usuario
    ve el detalle de una propiedad.
    
    **Nota:** En producción, considera añadir rate limiting
    y validación de IP para evitar inflación artificial de vistas.
    """
    success = increment_views(db, property_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    return None


@router.post(
    "/{property_id}/status",
    response_model=PropertyResponse,
    summary="Cambiar estado",
)
def update_property_status(
    property_id: int,
    new_status: str = Query(..., description=f"Nuevo estado: {PROPERTY_STATUS}"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Cambia el estado de una propiedad.
    
    **Estados válidos:**
    - draft: Borrador (no visible)
    - pending: Pendiente de revisión
    - active: Activa y visible
    - sold: Vendida
    - rented: Alquilada
    - paused: Pausada temporalmente
    
    **Requiere:** Ser el propietario o admin.
    """
    if new_status not in PROPERTY_STATUS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Estado inválido. Estados válidos: {PROPERTY_STATUS}"
        )
    
    prop = get_property(db, property_id)
    
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    _ensure_owner_or_admin(prop, current_user)
    
    updated_prop = change_status(db, property_id, new_status)
    return PropertyResponse.model_validate(updated_prop)


@router.post(
    "/{property_id}/featured",
    response_model=PropertyResponse,
    summary="Toggle destacada (Admin)",
)
def toggle_property_featured(
    property_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """
    Cambia el estado de destacado de una propiedad.
    
    **Solo administradores.**
    
    Las propiedades destacadas aparecen en la sección especial
    de la página principal.
    """
    prop = toggle_featured(db, property_id)
    
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    return PropertyResponse.model_validate(prop)


