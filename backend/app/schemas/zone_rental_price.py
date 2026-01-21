"""
Zone Rental Price Schemas

Schemas de Pydantic para validación de precios de alquiler por zona.
"""

from datetime import datetime
from typing import Optional
from decimal import Decimal
from pydantic import BaseModel, Field


class ZoneRentalPriceBase(BaseModel):
    """Schema base para precios de alquiler por zona"""
    zone_name: str = Field(..., min_length=2, max_length=100, description="Nombre de la zona/ciudad")
    zone_key: str = Field(..., min_length=2, max_length=50, description="Clave única (ej: 'madrid', 'barcelona')")
    price_per_sqm: Decimal = Field(..., ge=0, description="Precio por m²/mes en euros")
    notes: Optional[str] = Field(None, max_length=500, description="Notas adicionales")


class ZoneRentalPriceCreate(ZoneRentalPriceBase):
    """Schema para crear un nuevo precio de zona"""
    is_active: bool = Field(True, description="Si el precio está activo")


class ZoneRentalPriceUpdate(BaseModel):
    """Schema para actualizar un precio de zona"""
    zone_name: Optional[str] = Field(None, min_length=2, max_length=100)
    zone_key: Optional[str] = Field(None, min_length=2, max_length=50)
    price_per_sqm: Optional[Decimal] = Field(None, ge=0)
    is_active: Optional[bool] = None
    notes: Optional[str] = Field(None, max_length=500)


class ZoneRentalPriceResponse(ZoneRentalPriceBase):
    """Schema de respuesta para precio de zona"""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ZoneRentalPriceListResponse(BaseModel):
    """Schema de respuesta para lista de precios"""
    items: list[ZoneRentalPriceResponse]
    total: int

