"""
Subscription Model

Modelo para suscripciones por m² de Viennify.
Permite a los usuarios suscribirse a metros cuadrados de una propiedad.
"""

from sqlalchemy import (
    Column, Integer, String, Float, DateTime, 
    ForeignKey, Numeric, Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Subscription(Base):
    """
    Modelo de Suscripción por m²
    
    Representa la suscripción de un usuario a metros cuadrados
    de una propiedad específica. Modelo innovador de Viennify.
    
    Attributes:
        id: Identificador único
        user_id: ID del usuario suscriptor
        property_id: ID de la propiedad
        
        square_meters: Cantidad de m² suscritos
        monthly_payment: Pago mensual en euros
        
        start_date: Fecha de inicio de suscripción
        end_date: Fecha de fin (si aplica)
        
        status: active, paused, cancelled, completed
        
        accumulated_equity: Ahorro acumulado hacia la compra
        months_subscribed: Meses totales de suscripción
    """
    
    __tablename__ = "subscriptions"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Foreign Keys
    # ==========================================
    user_id = Column(
        Integer, 
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    property_id = Column(
        Integer, 
        ForeignKey("properties.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    # ==========================================
    # Subscription Details
    # ==========================================
    square_meters = Column(Float, nullable=False)  # m² suscritos
    monthly_payment = Column(Numeric(10, 2), nullable=False)  # Pago mensual €
    price_per_sqm = Column(Numeric(8, 2), nullable=False)  # €/m²/mes
    billing_cycle = Column(String(20), default="monthly")
    
    # ==========================================
    # Dates
    # ==========================================
    start_date = Column(DateTime(timezone=True))
    end_date = Column(DateTime(timezone=True))  # Null si indefinido
    
    # ==========================================
    # Status
    # ==========================================
    status = Column(
        String(50), 
        default="active",
        index=True
    )  # active, paused, cancelled, completed
    
    pause_reason = Column(String(200))  # Razón de pausa
    cancellation_reason = Column(Text)  # Razón de cancelación
    
    # ==========================================
    # Financial Tracking
    # ==========================================
    accumulated_equity = Column(
        Numeric(12, 2), 
        default=0
    )  # Ahorro acumulado hacia compra
    
    months_subscribed = Column(Integer, default=0)  # Meses totales
    total_paid = Column(Numeric(12, 2), default=0)  # Total pagado
    
    # ==========================================
    # Purchase Option
    # ==========================================
    locked_purchase_price = Column(Numeric(12, 2))  # Precio de compra congelado
    equity_percentage = Column(Float, default=0)  # % del pago que va a equity
    
    # ==========================================
    # Timestamps
    # ==========================================
    created_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(),
        nullable=False
    )
    updated_at = Column(
        DateTime(timezone=True), 
        onupdate=func.now()
    )
    
    # ==========================================
    # Relationships
    # ==========================================
    user = relationship("User", back_populates="subscriptions")
    subscribed_property = relationship("Property", back_populates="subscriptions")
    
    # ==========================================
    # Methods
    # ==========================================
    
    def __repr__(self):
        return f"<Subscription(id={self.id}, user_id={self.user_id}, sqm={self.square_meters})>"
    
    def is_subscription_active(self) -> bool:
        """Verifica si la suscripción está activa"""
        return self.status == "active"
    
    def calculate_monthly_payment(self) -> float:
        """Calcula el pago mensual basado en m² y precio"""
        return float(self.square_meters) * float(self.price_per_sqm)

