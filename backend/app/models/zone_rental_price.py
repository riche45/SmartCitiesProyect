"""
Zone Rental Price Model

Modelo para almacenar precios de alquiler tradicional por zona/ciudad.
Permite a los admins configurar precios de mercado para comparación con suscripciones.
"""

from sqlalchemy import Column, Integer, String, Numeric, DateTime, Boolean
from sqlalchemy.sql import func
from app.database import Base


class ZoneRentalPrice(Base):
    """
    Modelo de Precio de Alquiler por Zona
    
    Attributes:
        id: Identificador único
        zone_name: Nombre de la zona/ciudad (ej: "Madrid", "Barcelona")
        zone_key: Clave única para identificar la zona (ej: "madrid", "barcelona")
        price_per_sqm: Precio por m²/mes en euros
        is_active: Si el precio está activo
        notes: Notas adicionales sobre el precio
        created_at: Fecha de creación
        updated_at: Fecha de última actualización
    """
    
    __tablename__ = "zone_rental_prices"
    
    id = Column(Integer, primary_key=True, index=True)
    zone_name = Column(String(100), nullable=False, unique=True, index=True)
    zone_key = Column(String(50), nullable=False, unique=True, index=True)
    price_per_sqm = Column(Numeric(10, 2), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    notes = Column(String(500), nullable=True)
    
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )
    
    def __repr__(self):
        return f"<ZoneRentalPrice(id={self.id}, zone='{self.zone_name}', price={self.price_per_sqm}€/m²)>"

