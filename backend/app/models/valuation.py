"""
Valuation Model

Modelo para almacenar valoraciones de propiedades
generadas por el sistema de Machine Learning de Viennify.
"""

from sqlalchemy import (
    Column, Integer, String, Float, DateTime, 
    ForeignKey, Numeric, Text, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Valuation(Base):
    """
    Modelo de Valoración ML
    
    Almacena los resultados de valoraciones de propiedades
    realizadas por el modelo de Machine Learning de Viennify.
    
    Permite:
    - Guardar historial de valoraciones
    - Tracking de accuracy del modelo
    - Análisis de mercado
    
    Attributes:
        id: Identificador único
        user_id: Usuario que solicitó la valoración (opcional)
        
        # Input data (características de la propiedad)
        property_type, city, neighborhood, square_meters, etc.
        
        # ML Output
        estimated_value: Valor estimado en euros
        confidence_score: Confianza del modelo (0-1)
        price_range_min/max: Rango de precio estimado
        
        # Comparables
        comparable_properties: IDs de propiedades similares usadas
        
        # Status
        status: completed, pending, error
    """
    
    __tablename__ = "valuations"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Foreign Keys (optional)
    # ==========================================
    user_id = Column(
        Integer, 
        ForeignKey("users.id", ondelete="SET NULL"),
        index=True
    )  # Usuario que solicitó (puede ser anónimo)
    
    property_id = Column(
        Integer, 
        ForeignKey("properties.id", ondelete="SET NULL")
    )  # Si está valorando una propiedad existente
    
    # ==========================================
    # Input: Property Characteristics
    # ==========================================
    property_type = Column(String(50))  # apartment, house, studio, etc.
    
    # Location
    city = Column(String(100))
    neighborhood = Column(String(100))
    district = Column(String(100))
    postal_code = Column(String(10))
    address = Column(String(300))
    
    # Size & Rooms
    square_meters = Column(Float)
    bedrooms = Column(Integer)
    bathrooms = Column(Float)
    
    # Building
    floor_number = Column(Integer)
    total_floors = Column(Integer)
    year_built = Column(Integer)
    has_elevator = Column(Integer)  # 0 or 1
    
    # Condition & Features
    condition = Column(String(50))  # new, good, needs_renovation
    energy_rating = Column(String(10))  # A-G
    
    # Amenities (JSON for flexibility)
    amenities = Column(JSON, default={})
    """
    {
        "has_parking": true,
        "has_terrace": true,
        "has_pool": false,
        ...
    }
    """
    
    # ==========================================
    # Contact Information (for lead generation)
    # ==========================================
    contact_name = Column(String(200))  # Nombre de contacto
    contact_email = Column(String(255), index=True)  # Email para seguimiento
    contact_phone = Column(String(20))  # Teléfono de contacto
    
    # ==========================================
    # ML Output
    # ==========================================
    estimated_value = Column(Numeric(12, 2))  # Valor estimado €
    
    confidence_score = Column(Float)  # 0.0 - 1.0
    
    price_range_min = Column(Numeric(12, 2))  # Rango bajo
    price_range_max = Column(Numeric(12, 2))  # Rango alto
    
    estimated_price_per_sqm = Column(Numeric(8, 2))  # €/m²
    
    # Comparables usados
    comparable_properties = Column(JSON, default=[])  # IDs de propiedades similares
    """
    [
        {"id": 123, "price": 250000, "similarity": 0.95},
        {"id": 456, "price": 275000, "similarity": 0.89},
        ...
    ]
    """
    
    # ==========================================
    # Model Information
    # ==========================================
    model_version = Column(String(50))  # Versión del modelo ML
    model_name = Column(String(100))  # Nombre del modelo
    features_used = Column(JSON, default=[])  # Features usadas
    
    # ==========================================
    # Status
    # ==========================================
    status = Column(
        String(50), 
        default="completed"
    )  # pending, completed, error
    
    error_message = Column(Text)  # Si hubo error
    
    # ==========================================
    # Feedback (para mejorar el modelo)
    # ==========================================
    actual_sale_price = Column(Numeric(12, 2))  # Precio real de venta
    feedback_rating = Column(Integer)  # 1-5 rating del usuario
    feedback_comment = Column(Text)
    
    # ==========================================
    # Timestamps
    # ==========================================
    created_at = Column(
        DateTime(timezone=True), 
        server_default=func.now(),
        nullable=False
    )
    
    # ==========================================
    # Relationships
    # ==========================================
    user = relationship("User", back_populates="valuations")
    
    # ==========================================
    # Methods
    # ==========================================
    
    def __repr__(self):
        return f"<Valuation(id={self.id}, estimated={self.estimated_value}, confidence={self.confidence_score})>"
    
    @property
    def is_high_confidence(self) -> bool:
        """Verifica si la valoración tiene alta confianza (>80%)"""
        return self.confidence_score and self.confidence_score >= 0.8
    
    @property
    def accuracy(self) -> float:
        """Calcula la precisión si hay precio real de venta"""
        if self.actual_sale_price and self.estimated_value:
            diff = abs(float(self.actual_sale_price) - float(self.estimated_value))
            return 1 - (diff / float(self.actual_sale_price))
        return None

