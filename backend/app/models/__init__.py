"""
Database Models

Este módulo exporta todos los modelos de SQLAlchemy.
Importar desde aquí para asegurar que todos los modelos
estén registrados con Base.metadata para Alembic.
"""

from app.models.user import User
from app.models.property import Property
from app.models.property_image import PropertyImage
from app.models.favorite import Favorite
from app.models.subscription import Subscription
from app.models.rent_to_own_lead import RentToOwnLead
from app.models.valuation import Valuation
from app.models.zone_rental_price import ZoneRentalPrice

# Exportar todos los modelos
__all__ = [
    "User",
    "Property",
    "PropertyImage",
    "Favorite",
    "Subscription",
    "RentToOwnLead",
    "Valuation",
    "ZoneRentalPrice",
]

