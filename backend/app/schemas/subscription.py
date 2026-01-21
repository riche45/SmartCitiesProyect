from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

SUBSCRIPTION_STATUS = ["pending", "active", "cancelled", "ended"]
BILLING_CYCLES = ["monthly"]


class SubscriptionCreate(BaseModel):
    property_id: int
    square_meters: float = Field(..., gt=0, description="Metros cuadrados a suscribir")
    price_per_sqm: float = Field(..., ge=0, description="Precio €/m²/mes")
    start_date: Optional[datetime] = None
    billing_cycle: str = Field("monthly", description=str(BILLING_CYCLES))


class SubscriptionResponse(BaseModel):
    id: int
    user_id: int
    property_id: int
    square_meters: float
    price_per_sqm: float
    monthly_payment: float
    status: str
    billing_cycle: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SubscriptionListResponse(BaseModel):
    items: list[SubscriptionResponse]
    total: int

