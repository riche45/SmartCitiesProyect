"""
Property Schemas

Schemas de Pydantic para validación de propiedades.

Patrón:
- Base: Campos comunes
- Create: Para crear (incluye validaciones estrictas)
- Update: Campos opcionales para actualizar
- Response: Lo que retorna la API
- List: Versión simplificada para listados
"""

from datetime import datetime
from typing import Optional, List, Dict, Any
from decimal import Decimal
from pydantic import BaseModel, Field, field_validator
import re

# Import PropertyImage response schema
from app.schemas.property_image import PropertyImageResponse


# ==========================================
# Enums como constantes
# ==========================================

LISTING_TYPES = ["sale", "rent", "subscription", "rent_to_own"]
PROPERTY_TYPES = ["apartment", "house", "studio", "penthouse", "duplex", "loft", "villa", "land"]
PROPERTY_STATUS = ["draft", "pending", "active", "sold", "rented", "paused"]
ENERGY_RATINGS = ["A", "B", "C", "D", "E", "F", "G"]
CONDITIONS = ["new", "good", "needs_renovation"]


# ==========================================
# Amenities Schema
# ==========================================

class AmenitiesSchema(BaseModel):
    """
    Schema para las amenidades de una propiedad.
    Todos los campos son opcionales.
    """
    has_elevator: Optional[bool] = False
    has_parking: Optional[bool] = False
    parking_spaces: Optional[int] = 0
    has_pool: Optional[bool] = False
    has_gym: Optional[bool] = False
    has_terrace: Optional[bool] = False
    terrace_sqm: Optional[float] = None
    has_garden: Optional[bool] = False
    has_storage: Optional[bool] = False
    has_air_conditioning: Optional[bool] = False
    has_heating: Optional[bool] = False
    heating_type: Optional[str] = None  # central, individual, radiant
    is_furnished: Optional[bool] = False
    pets_allowed: Optional[bool] = False
    is_accessible: Optional[bool] = False


# ==========================================
# Base Schema
# ==========================================

class PropertyBase(BaseModel):
    """
    Campos base compartidos por todos los schemas de propiedad.
    
    Incluye validaciones para:
    - listing_type: Debe ser sale, rent o subscription
    - property_type: Debe ser uno de los tipos válidos
    """
    title: str = Field(..., min_length=5, max_length=200)
    description: Optional[str] = None
    
    # Precio y tipo
    price: Decimal = Field(..., ge=0, description="Precio en euros")
    listing_type: str = Field(..., description="sale, rent, o subscription")
    property_type: str = Field(..., description="apartment, house, studio, etc.")
    
    # Características
    bedrooms: Optional[int] = Field(0, ge=0, le=50)
    bathrooms: Optional[float] = Field(1, ge=0, le=20)
    square_meters: Optional[float] = Field(None, ge=1, le=100000)
    
    floor_number: Optional[int] = Field(None, ge=-5, le=200)
    total_floors: Optional[int] = Field(None, ge=1, le=200)
    year_built: Optional[int] = Field(None, ge=1800, le=2100)
    
    condition: Optional[str] = None
    energy_rating: Optional[str] = None
    
    # Ubicación
    address: Optional[str] = Field(None, max_length=300)
    city: str = Field(..., max_length=100)
    neighborhood: Optional[str] = Field(None, max_length=100)
    district: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=10)
    country: Optional[str] = Field("España", max_length=100)
    
    latitude: Optional[Decimal] = Field(None, ge=-90, le=90)
    longitude: Optional[Decimal] = Field(None, ge=-180, le=180)
    
    # Suscripción
    is_subscription_available: Optional[bool] = False
    min_subscription_sqm: Optional[float] = None
    subscription_price_per_sqm: Optional[Decimal] = None

    @field_validator('listing_type')
    @classmethod
    def validate_listing_type(cls, v: str) -> str:
        """Valida que el tipo de listado sea válido."""
        if v not in LISTING_TYPES:
            raise ValueError(f'listing_type debe ser uno de: {LISTING_TYPES}')
        return v
    
    @field_validator('property_type')
    @classmethod
    def validate_property_type(cls, v: str) -> str:
        """Valida que el tipo de propiedad sea válido."""
        if v not in PROPERTY_TYPES:
            raise ValueError(f'property_type debe ser uno de: {PROPERTY_TYPES}')
        return v
    
    @field_validator('energy_rating')
    @classmethod
    def validate_energy_rating(cls, v: Optional[str]) -> Optional[str]:
        """Valida que el rating energético sea válido."""
        if v is not None and v not in ENERGY_RATINGS:
            raise ValueError(f'energy_rating debe ser uno de: {ENERGY_RATINGS}')
        return v
    
    @field_validator('condition')
    @classmethod
    def validate_condition(cls, v: Optional[str]) -> Optional[str]:
        """Valida que la condición sea válida."""
        if v is not None and v not in CONDITIONS:
            raise ValueError(f'condition debe ser uno de: {CONDITIONS}')
        return v


# ==========================================
# Create Schema
# ==========================================

class PropertyCreate(PropertyBase):
    """
    Schema para crear una propiedad.
    
    Campos adicionales para creación:
    - images: Lista de URLs de imágenes
    - main_image: URL de la imagen principal
    - amenities: Objeto con amenidades
    """
    images: Optional[List[str]] = []
    main_image: Optional[str] = None
    virtual_tour_url: Optional[str] = Field(None, max_length=500)
    video_url: Optional[str] = Field(None, max_length=500)
    
    amenities: Optional[Dict[str, Any]] = {}
    
    @field_validator('images')
    @classmethod
    def validate_images(cls, v: Optional[List[str]]) -> List[str]:
        """Valida que las URLs de imágenes sean válidas."""
        if v is None:
            return []
        # Validación básica de URLs
        url_pattern = re.compile(r'^https?://')
        for url in v:
            if not url_pattern.match(url):
                raise ValueError(f'URL de imagen inválida: {url}')
        return v


# ==========================================
# Update Schema
# ==========================================

class PropertyUpdate(BaseModel):
    """
    Schema para actualizar una propiedad.
    Todos los campos son opcionales.
    """
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    description: Optional[str] = None
    
    price: Optional[Decimal] = Field(None, ge=0)
    listing_type: Optional[str] = None
    property_type: Optional[str] = None
    
    bedrooms: Optional[int] = Field(None, ge=0, le=50)
    bathrooms: Optional[float] = Field(None, ge=0, le=20)
    square_meters: Optional[float] = Field(None, ge=1, le=100000)
    
    floor_number: Optional[int] = Field(None, ge=-5, le=200)
    total_floors: Optional[int] = Field(None, ge=1, le=200)
    year_built: Optional[int] = Field(None, ge=1800, le=2100)
    
    condition: Optional[str] = None
    energy_rating: Optional[str] = None
    
    address: Optional[str] = Field(None, max_length=300)
    city: Optional[str] = Field(None, max_length=100)
    neighborhood: Optional[str] = Field(None, max_length=100)
    district: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=10)
    country: Optional[str] = Field(None, max_length=100)
    
    latitude: Optional[Decimal] = None
    longitude: Optional[Decimal] = None
    
    images: Optional[List[str]] = None
    main_image: Optional[str] = None
    virtual_tour_url: Optional[str] = None
    video_url: Optional[str] = None
    
    amenities: Optional[Dict[str, Any]] = None
    
    status: Optional[str] = None
    is_featured: Optional[bool] = None
    
    is_subscription_available: Optional[bool] = None
    min_subscription_sqm: Optional[float] = None
    subscription_price_per_sqm: Optional[Decimal] = None

    @field_validator('listing_type')
    @classmethod
    def validate_listing_type(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in LISTING_TYPES:
            raise ValueError(f'listing_type debe ser uno de: {LISTING_TYPES}')
        return v
    
    @field_validator('property_type')
    @classmethod
    def validate_property_type(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in PROPERTY_TYPES:
            raise ValueError(f'property_type debe ser uno de: {PROPERTY_TYPES}')
        return v
    
    @field_validator('status')
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in PROPERTY_STATUS:
            raise ValueError(f'status debe ser uno de: {PROPERTY_STATUS}')
        return v


# ==========================================
# Response Schema
# ==========================================

class PropertyResponse(PropertyBase):
    """
    Schema de respuesta completa para una propiedad.
    Incluye todos los campos + metadatos.
    """
    id: int
    slug: Optional[str] = None
    price_per_sqm: Optional[Decimal] = None
    
    images: List[PropertyImageResponse] = []
    main_image: Optional[str] = None
    virtual_tour_url: Optional[str] = None
    video_url: Optional[str] = None
    
    amenities: Optional[Dict[str, Any]] = {}
    
    status: str
    is_featured: bool
    is_verified: bool
    views_count: int
    favorites_count: int
    
    owner_id: int
    
    created_at: datetime
    updated_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


# ==========================================
# List Response (versión simplificada)
# ==========================================

class PropertyListItem(BaseModel):
    """
    Schema simplificado para listados de propiedades.
    Solo incluye campos necesarios para cards/preview.
    """
    id: int
    title: str
    slug: Optional[str] = None
    
    price: Decimal
    listing_type: str
    property_type: str
    
    bedrooms: Optional[int] = 0
    bathrooms: Optional[float] = 1
    square_meters: Optional[float] = None
    
    city: str
    neighborhood: Optional[str] = None
    
    main_image: Optional[str] = None
    
    status: str
    is_featured: bool
    
    created_at: datetime
    
    class Config:
        from_attributes = True


class PropertyListResponse(BaseModel):
    """
    Respuesta paginada de lista de propiedades.
    """
    items: List[PropertyListItem]
    total: int
    page: int
    page_size: int
    total_pages: int


# ==========================================
# Filter Schema
# ==========================================

class PropertyFilter(BaseModel):
    """
    Schema para filtros de búsqueda de propiedades.
    Todos los campos son opcionales.
    """
    listing_type: Optional[str] = None
    property_type: Optional[str] = None
    
    min_price: Optional[Decimal] = None
    max_price: Optional[Decimal] = None
    
    min_bedrooms: Optional[int] = None
    max_bedrooms: Optional[int] = None
    
    min_bathrooms: Optional[float] = None
    max_bathrooms: Optional[float] = None
    
    min_sqm: Optional[float] = None
    max_sqm: Optional[float] = None
    
    city: Optional[str] = None
    neighborhood: Optional[str] = None
    
    # Amenities
    has_elevator: Optional[bool] = None
    has_parking: Optional[bool] = None
    has_pool: Optional[bool] = None
    has_terrace: Optional[bool] = None
    is_furnished: Optional[bool] = None
    pets_allowed: Optional[bool] = None
    
    is_subscription_available: Optional[bool] = None
    is_featured: Optional[bool] = None
    
    # Ordenamiento
    sort_by: Optional[str] = Field(
        "created_at", 
        description="Campo por el que ordenar: price, created_at, square_meters"
    )
    sort_order: Optional[str] = Field(
        "desc", 
        description="Orden: asc o desc"
    )


