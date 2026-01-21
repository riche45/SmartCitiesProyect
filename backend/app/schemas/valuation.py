"""
Valuation Schemas

Schemas Pydantic para validación de valoraciones de propiedades.
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, List, Any
from datetime import datetime
from decimal import Decimal


# ==========================================
# Request Schemas
# ==========================================

class ValuationCreate(BaseModel):
    """Schema para crear una nueva valoración"""
    
    # Location
    city: str = Field(..., min_length=2, max_length=100)
    neighborhood: Optional[str] = Field(None, max_length=100)
    district: Optional[str] = Field(None, max_length=100)
    postal_code: str = Field(..., min_length=4, max_length=10)
    address: Optional[str] = Field(None, max_length=300)
    
    # Property characteristics
    property_type: str = Field(..., description="apartment, house, studio, penthouse, duplex")
    square_meters: float = Field(..., gt=0, description="Square meters of the property")
    bedrooms: int = Field(..., ge=0)
    bathrooms: float = Field(..., gt=0)
    
    # Building details
    floor_number: Optional[int] = Field(None, description="Floor number, None for houses")
    year_built: Optional[int] = Field(None, ge=1800, le=2030)
    has_elevator: bool = False
    
    # Condition
    condition: str = Field(..., description="new, excellent, good, needs_renovation")
    
    # Amenities
    has_parking: bool = False
    has_terrace: bool = False
    has_pool: bool = False
    
    # Additional info
    additional_info: Optional[str] = Field(None, max_length=2000)
    
    # Contact info (for lead generation)
    contact_name: str = Field(..., min_length=2, max_length=200)
    contact_email: str = Field(..., description="Email for contact")
    contact_phone: str = Field(..., min_length=9, max_length=20)
    
    @validator('property_type')
    def validate_property_type(cls, v):
        allowed = ['apartment', 'house', 'studio', 'penthouse', 'duplex']
        if v not in allowed:
            raise ValueError(f'property_type must be one of {allowed}')
        return v
    
    @validator('condition')
    def validate_condition(cls, v):
        allowed = ['new', 'excellent', 'good', 'needs_renovation']
        if v not in allowed:
            raise ValueError(f'condition must be one of {allowed}')
        return v
    
    @validator('contact_email')
    def validate_email(cls, v):
        import re
        pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
        if not re.match(pattern, v):
            raise ValueError('Invalid email format')
        return v


# ==========================================
# Response Schemas
# ==========================================

class ValuationResult(BaseModel):
    """Schema para el resultado de una valoración"""
    
    id: int
    user_id: Optional[int]
    
    # Input data
    property_type: str
    city: str
    neighborhood: Optional[str]
    square_meters: float
    bedrooms: int
    bathrooms: float
    condition: str
    
    # ML Output
    estimated_value: Optional[Decimal]
    confidence_score: Optional[float]
    price_range_min: Optional[Decimal]
    price_range_max: Optional[Decimal]
    estimated_price_per_sqm: Optional[Decimal]
    
    # Viennify Offers (calculated based on real market value)
    viennify_offer: Optional[Decimal] = None
    viennify_offer_percentage: Optional[float] = None
    viennify_premium_offer: Optional[Decimal] = None
    premium_offer_percentage: Optional[float] = None
    premium_offer_expires_hours: Optional[int] = None
    
    # Comparables
    comparable_properties: Optional[List[Dict[str, Any]]] = []
    
    # Status
    status: str
    model_version: Optional[str]
    
    # Timestamps
    created_at: datetime
    
    class Config:
        from_attributes = True


class ValuationBasic(BaseModel):
    """Schema básico de valoración para listados"""
    
    id: int
    property_type: str
    city: str
    square_meters: float
    estimated_value: Optional[Decimal]
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class ValuationList(BaseModel):
    """Schema para listado paginado de valoraciones"""
    
    items: List[ValuationBasic]
    total: int
    page: int
    size: int
    pages: int

