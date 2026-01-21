from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, EmailStr


LEAD_STATUS = ["new", "contacted", "qualified", "nurturing", "converted", "inactive", "archived"]
LEAD_SOURCES = ["web", "referral", "facebook_ad", "google_ad", "other"]


class RentToOwnLeadBase(BaseModel):
    full_name: Optional[str] = Field(None, max_length=200)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=20)
    monthly_budget: Optional[float] = Field(None, ge=0)
    target_price: Optional[float] = Field(None, ge=0)
    preferred_city: Optional[str] = Field(None, max_length=100)
    preferred_neighborhoods: Optional[str] = Field(None, max_length=500)
    desired_bedrooms: Optional[int] = Field(None, ge=0)
    desired_bathrooms: Optional[int] = Field(None, ge=0)
    desired_sqm_min: Optional[int] = Field(None, ge=0)
    desired_sqm_max: Optional[int] = Field(None, ge=0)
    property_type_preference: Optional[str] = Field(None, max_length=100)
    current_situation: Optional[str] = Field(None, max_length=100)
    timeline: Optional[str] = Field(None, max_length=50)
    employment_status: Optional[str] = Field(None, max_length=100)
    notes: Optional[str] = None
    source: Optional[str] = Field(None, max_length=100)
    utm_source: Optional[str] = Field(None, max_length=100)
    utm_medium: Optional[str] = Field(None, max_length=100)
    utm_campaign: Optional[str] = Field(None, max_length=100)
    landing_page: Optional[str] = Field(None, max_length=500)
    assigned_to: Optional[str] = Field(None, max_length=100)


class RentToOwnLeadCreate(RentToOwnLeadBase):
    status: Optional[str] = Field("new", description=str(LEAD_STATUS))


class RentToOwnLeadUpdate(BaseModel):
    full_name: Optional[str] = Field(None, max_length=200)
    phone: Optional[str] = Field(None, max_length=20)
    monthly_budget: Optional[float] = Field(None, ge=0)
    target_price: Optional[float] = Field(None, ge=0)
    preferred_city: Optional[str] = Field(None, max_length=100)
    preferred_neighborhoods: Optional[str] = Field(None, max_length=500)
    desired_bedrooms: Optional[int] = Field(None, ge=0)
    desired_bathrooms: Optional[int] = Field(None, ge=0)
    desired_sqm_min: Optional[int] = Field(None, ge=0)
    desired_sqm_max: Optional[int] = Field(None, ge=0)
    property_type_preference: Optional[str] = Field(None, max_length=100)
    current_situation: Optional[str] = Field(None, max_length=100)
    timeline: Optional[str] = Field(None, max_length=50)
    employment_status: Optional[str] = Field(None, max_length=100)
    notes: Optional[str] = None
    status: Optional[str] = Field(None, description=str(LEAD_STATUS))
    assigned_to: Optional[str] = Field(None, max_length=100)


class RentToOwnLeadResponse(RentToOwnLeadBase):
    id: int
    status: str
    score: Optional[int] = 0
    created_at: datetime
    updated_at: Optional[datetime] = None
    converted_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class RentToOwnLeadListResponse(BaseModel):
    items: List[RentToOwnLeadResponse]
    total: int
    page: int
    page_size: int
    total_pages: int

