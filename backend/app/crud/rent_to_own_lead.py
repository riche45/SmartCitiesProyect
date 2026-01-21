from typing import List, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc, or_

from app.models.rent_to_own_lead import RentToOwnLead
from app.schemas.rent_to_own_lead import RentToOwnLeadCreate, RentToOwnLeadUpdate


def get_leads(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    status: Optional[str] = None,
    search: Optional[str] = None,
    assigned_to: Optional[str] = None,
    is_admin: bool = False,
) -> Tuple[List[RentToOwnLead], int]:
    query = db.query(RentToOwnLead)

    if status:
        query = query.filter(RentToOwnLead.status == status)

    if search:
        term = f"%{search.lower()}%"
        query = query.filter(
            or_(
                RentToOwnLead.full_name.ilike(term),
                RentToOwnLead.email.ilike(term),
                RentToOwnLead.phone.ilike(term),
                RentToOwnLead.preferred_city.ilike(term),
                RentToOwnLead.preferred_neighborhoods.ilike(term),
            )
        )

    # Si es agente (no admin), limitar a asignados a él o sin asignar
    if not is_admin:
        query = query.filter(
            or_(
                RentToOwnLead.assigned_to == assigned_to,
                RentToOwnLead.assigned_to.is_(None),
            )
        )

    total = query.count()
    leads = query.order_by(desc(RentToOwnLead.created_at)).offset(skip).limit(limit).all()
    return leads, total


def get_lead(db: Session, lead_id: int) -> Optional[RentToOwnLead]:
    return db.query(RentToOwnLead).filter(RentToOwnLead.id == lead_id).first()


def create_lead(db: Session, lead_in: RentToOwnLeadCreate) -> RentToOwnLead:
    db_lead = RentToOwnLead(
        email=lead_in.email,
        full_name=lead_in.full_name,
        phone=lead_in.phone,
        monthly_budget=lead_in.monthly_budget,
        target_price=lead_in.target_price,
        preferred_city=lead_in.preferred_city,
        preferred_neighborhoods=lead_in.preferred_neighborhoods,
        desired_bedrooms=lead_in.desired_bedrooms,
        desired_bathrooms=lead_in.desired_bathrooms,
        desired_sqm_min=lead_in.desired_sqm_min,
        desired_sqm_max=lead_in.desired_sqm_max,
        property_type_preference=lead_in.property_type_preference,
        current_situation=lead_in.current_situation,
        timeline=lead_in.timeline,
        employment_status=lead_in.employment_status,
        notes=lead_in.notes,
        source=lead_in.source,
        utm_source=lead_in.utm_source,
        utm_medium=lead_in.utm_medium,
        utm_campaign=lead_in.utm_campaign,
        landing_page=lead_in.landing_page,
        assigned_to=lead_in.assigned_to,
        status=lead_in.status or "new",
    )
    db.add(db_lead)
    db.commit()
    db.refresh(db_lead)
    return db_lead


def update_lead(db: Session, db_lead: RentToOwnLead, lead_in: RentToOwnLeadUpdate) -> RentToOwnLead:
    data = lead_in.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(db_lead, field, value)
    db.commit()
    db.refresh(db_lead)
    return db_lead

