from typing import List, Tuple
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.models.subscription import Subscription
from app.schemas.subscription import SubscriptionCreate


def create_subscription(db: Session, user_id: int, sub_in: SubscriptionCreate) -> Subscription:
    total_monthly = sub_in.square_meters * sub_in.price_per_sqm
    db_sub = Subscription(
        user_id=user_id,
        property_id=sub_in.property_id,
        square_meters=sub_in.square_meters,
        price_per_sqm=sub_in.price_per_sqm,
        monthly_payment=total_monthly,
        status="pending",
        billing_cycle=sub_in.billing_cycle,
        start_date=sub_in.start_date or datetime.utcnow(),
    )
    db.add(db_sub)
    db.commit()
    db.refresh(db_sub)
    return db_sub


def get_user_subscriptions(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 20,
) -> Tuple[List[Subscription], int]:
    query = db.query(Subscription).filter(Subscription.user_id == user_id).order_by(desc(Subscription.created_at))
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total


def update_subscription_status(
    db: Session,
    sub_id: int,
    new_status: str,
) -> Subscription | None:
    sub = db.query(Subscription).filter(Subscription.id == sub_id).first()
    if not sub:
        return None
    sub.status = new_status
    db.commit()
    db.refresh(sub)
    return sub

