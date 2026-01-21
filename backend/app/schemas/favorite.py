"""
Favorite Schemas

Schemas de Pydantic para gestión de favoritos.
"""

from datetime import datetime
from typing import Optional, List
from decimal import Decimal
from pydantic import BaseModel, Field


# ==========================================
# Base Schema
# ==========================================

class FavoriteBase(BaseModel):
    """Campos base para favoritos."""
    property_id: int
    notes: Optional[str] = Field(None, max_length=500, description="Notas personales")


# ==========================================
# Create Schema
# ==========================================

class FavoriteCreate(BaseModel):
    """
    Schema para agregar una propiedad a favoritos.
    
    Solo necesita el ID de la propiedad.
    El user_id se obtiene del token.
    """
    property_id: int
    notes: Optional[str] = Field(None, max_length=500)


# ==========================================
# Update Schema
# ==========================================

class FavoriteUpdate(BaseModel):
    """Schema para actualizar notas de un favorito."""
    notes: Optional[str] = Field(None, max_length=500)


# ==========================================
# Response Schemas
# ==========================================

class FavoriteResponse(BaseModel):
    """
    Schema de respuesta para un favorito.
    Incluye info básica de la propiedad.
    """
    id: int
    property_id: int
    notes: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class FavoriteWithProperty(BaseModel):
    """
    Schema de respuesta con detalles de la propiedad.
    Usado para listar favoritos con preview de la propiedad.
    """
    id: int
    property_id: int
    notes: Optional[str] = None
    created_at: datetime
    
    # Info de la propiedad (para mostrar en cards)
    property_title: str
    property_price: Decimal
    property_listing_type: str
    property_city: str
    property_main_image: Optional[str] = None
    property_bedrooms: Optional[int] = None
    property_bathrooms: Optional[float] = None
    property_square_meters: Optional[float] = None
    property_status: str
    
    class Config:
        from_attributes = True


class FavoriteListResponse(BaseModel):
    """Respuesta paginada de favoritos."""
    items: List[FavoriteWithProperty]
    total: int
    page: int
    page_size: int
    total_pages: int


# ==========================================
# Check Response
# ==========================================

class FavoriteCheck(BaseModel):
    """
    Schema para verificar si una propiedad está en favoritos.
    Útil para el frontend para mostrar el estado del botón.
    """
    is_favorite: bool
    favorite_id: Optional[int] = None


