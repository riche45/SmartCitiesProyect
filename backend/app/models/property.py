"""
Property Model

Modelo principal de propiedades inmobiliarias.
Soporta venta, alquiler y suscripción por m².
"""

from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, 
    Text, ForeignKey, Numeric, JSON
)
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class Property(Base):
    """
    Modelo de Propiedad Inmobiliaria
    
    Representa una propiedad en el marketplace de Viennify.
    Puede ser listada para venta, alquiler o suscripción por m².
    
    Attributes:
        # Identificación
        id: Identificador único
        title: Título de la propiedad
        slug: URL-friendly slug (auto-generado)
        description: Descripción detallada
        
        # Precios y tipo de listado
        price: Precio de venta o alquiler mensual
        listing_type: sale, rent, subscription
        property_type: apartment, house, studio, etc.
        
        # Características físicas
        bedrooms, bathrooms, square_meters, etc.
        
        # Ubicación
        address, city, neighborhood, postal_code
        latitude, longitude (para mapas)
        
        # Imágenes
        images: Lista de URLs de imágenes
        main_image: URL de la imagen principal
        
        # Estado y métricas
        status: active, pending, sold, rented
        views_count, is_featured
        
        # Relaciones
        owner_id: Usuario propietario/agente
        
        # Timestamps
        created_at, updated_at, published_at
    """
    
    __tablename__ = "properties"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Basic Information
    # ==========================================
    title = Column(String(200), nullable=False)
    slug = Column(String(250), unique=True, index=True)
    description = Column(Text)
    
    # ==========================================
    # Pricing & Listing Type
    # ==========================================
    price = Column(Numeric(12, 2), nullable=False)  # Precio en euros
    price_per_sqm = Column(Numeric(10, 2))  # Precio por m² (calculado)
    
    listing_type = Column(
        String(50), 
        nullable=False,
        index=True
    )  # sale, rent, subscription, rent_to_own
    
    property_type = Column(
        String(50), 
        nullable=False,
        index=True
    )  # apartment, house, studio, penthouse, duplex, loft, villa, land
    
    # ==========================================
    # Physical Characteristics
    # ==========================================
    bedrooms = Column(Integer, default=0)
    bathrooms = Column(Float, default=1)  # Permite 1.5 baños
    square_meters = Column(Float)
    
    floor_number = Column(Integer)  # Piso (0 = planta baja)
    total_floors = Column(Integer)  # Total de pisos del edificio
    year_built = Column(Integer)
    
    # Estado de la propiedad
    condition = Column(String(50))  # new, good, needs_renovation
    energy_rating = Column(String(10))  # A, B, C, D, E, F, G
    
    # ==========================================
    # Amenities (flexible JSON)
    # ==========================================
    amenities = Column(JSON, default={})
    """
    Estructura de amenities:
    {
        "has_elevator": true,
        "has_parking": true,
        "parking_spaces": 2,
        "has_pool": false,
        "has_gym": false,
        "has_terrace": true,
        "terrace_sqm": 15,
        "has_garden": false,
        "has_storage": true,
        "has_air_conditioning": true,
        "has_heating": true,
        "heating_type": "central",
        "is_furnished": true,
        "pets_allowed": true,
        "is_accessible": false
    }
    """
    
    # ==========================================
    # Location
    # ==========================================
    address = Column(String(300))
    city = Column(String(100), index=True)
    neighborhood = Column(String(100), index=True)
    district = Column(String(100))
    postal_code = Column(String(10))
    country = Column(String(100), default="España")
    
    # Coordenadas para mapas
    latitude = Column(Numeric(10, 8))
    longitude = Column(Numeric(11, 8))
    
    # ==========================================
    # Images
    # ==========================================
    images = Column(ARRAY(String), default=[])  # Lista de URLs
    main_image = Column(String(500))  # URL de la imagen principal
    virtual_tour_url = Column(String(500))  # Tour virtual 360°
    video_url = Column(String(500))  # Video de la propiedad
    
    # ==========================================
    # Status & Metrics
    # ==========================================
    status = Column(
        String(50), 
        default="active",
        index=True
    )  # draft, pending, active, sold, rented, paused
    
    is_featured = Column(Boolean, default=False, index=True)
    is_verified = Column(Boolean, default=False)  # Verificado por Viennify
    views_count = Column(Integer, default=0)
    favorites_count = Column(Integer, default=0)
    
    # ==========================================
    # Subscription-specific (para suscripción por m²)
    # ==========================================
    is_subscription_available = Column(Boolean, default=False)
    min_subscription_sqm = Column(Float)  # Mínimo m² para suscripción
    subscription_price_per_sqm = Column(Numeric(8, 2))  # €/m²/mes
    
    # ==========================================
    # Foreign Keys
    # ==========================================
    owner_id = Column(
        Integer, 
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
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
    published_at = Column(DateTime(timezone=True))
    sold_at = Column(DateTime(timezone=True))  # Fecha de venta/alquiler
    
    # ==========================================
    # Relationships
    # ==========================================
    
    # Usuario propietario/agente
    owner = relationship(
        "User", 
        back_populates="properties",
        foreign_keys=[owner_id]
    )
    
    # Usuarios que tienen esta propiedad como favorita
    favorited_by = relationship(
        "Favorite",
        back_populates="favorite_property",
        cascade="all, delete-orphan"
    )
    
    # Suscripciones activas en esta propiedad
    subscriptions = relationship(
        "Subscription",
        back_populates="subscribed_property",
        cascade="all, delete-orphan"
    )
    
    # Imágenes de la propiedad
    images = relationship(
        "PropertyImage",
        back_populates="property",
        cascade="all, delete-orphan",
        order_by="PropertyImage.order"
    )
    
    # ==========================================
    # Methods
    # ==========================================
    
    def __repr__(self):
        return f"<Property(id={self.id}, title='{self.title[:30]}...', price={self.price})>"
    
    @property
    def is_for_sale(self) -> bool:
        """Verifica si la propiedad está en venta"""
        return self.listing_type == "sale"
    
    @property
    def is_for_rent(self) -> bool:
        """Verifica si la propiedad está en alquiler"""
        return self.listing_type == "rent"
    
    @property
    def is_available(self) -> bool:
        """Verifica si la propiedad está disponible"""
        return self.status == "active"
    
    def calculate_price_per_sqm(self) -> float:
        """Calcula el precio por metro cuadrado"""
        if self.square_meters and self.square_meters > 0:
            return float(self.price) / self.square_meters
        return 0

