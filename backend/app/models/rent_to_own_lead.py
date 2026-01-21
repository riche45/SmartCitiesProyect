"""
RentToOwnLead Model

Modelo para capturar leads interesados en el programa
"El Camino a Casa Propia" (Alquiler con Opción a Compra).
"""

from sqlalchemy import Column, Integer, String, DateTime, Numeric, Text
from sqlalchemy.sql import func
from app.database import Base


class RentToOwnLead(Base):
    """
    Modelo de Lead para Alquiler con Opción a Compra
    
    Captura información de personas interesadas en el programa
    "El Camino a Casa Propia" de Viennify.
    
    Este modelo es importante para:
    - Construir base de datos de futuros compradores
    - Entender el mercado y presupuestos
    - Conectar con propiedades adecuadas cuando estén disponibles
    
    Attributes:
        id: Identificador único
        email: Email de contacto
        phone: Teléfono (opcional)
        full_name: Nombre completo (opcional)
        
        monthly_budget: Presupuesto mensual disponible
        target_price: Precio objetivo de compra
        
        preferred_city: Ciudad preferida
        preferred_neighborhoods: Barrios de interés
        desired_bedrooms: Habitaciones deseadas
        desired_sqm: Metros cuadrados deseados
        
        current_situation: Situación actual (alquilando, con padres, etc.)
        timeline: Plazo para comprar (6 meses, 1 año, 2 años, etc.)
        
        status: new, contacted, qualified, converted, inactive
        notes: Notas internas del equipo
        
        source: Origen del lead (web, referral, ad, etc.)
        utm_source, utm_medium, utm_campaign: Tracking de marketing
    """
    
    __tablename__ = "rent_to_own_leads"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Contact Information
    # ==========================================
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(20))
    full_name = Column(String(200))
    
    # ==========================================
    # Financial Information
    # ==========================================
    monthly_budget = Column(Numeric(10, 2))  # Presupuesto mensual €
    target_price = Column(Numeric(12, 2))  # Precio objetivo de compra €
    current_savings = Column(Numeric(12, 2))  # Ahorros actuales €
    
    # ==========================================
    # Property Preferences
    # ==========================================
    preferred_city = Column(String(100))
    preferred_neighborhoods = Column(String(500))  # Lista separada por comas
    
    desired_bedrooms = Column(Integer)
    desired_bathrooms = Column(Integer)
    desired_sqm_min = Column(Integer)
    desired_sqm_max = Column(Integer)
    
    property_type_preference = Column(String(100))  # apartment, house, any
    
    # ==========================================
    # Situation & Timeline
    # ==========================================
    current_situation = Column(String(100))  # renting, with_parents, other
    timeline = Column(String(50))  # 6_months, 1_year, 2_years, flexible
    employment_status = Column(String(100))  # employed, self_employed, etc.
    
    # ==========================================
    # Lead Status
    # ==========================================
    status = Column(
        String(50), 
        default="new",
        index=True
    )  # new, contacted, qualified, nurturing, converted, inactive
    
    score = Column(Integer, default=0)  # Lead scoring (0-100)
    
    # ==========================================
    # Internal Notes
    # ==========================================
    notes = Column(Text)  # Notas del equipo
    last_contact_date = Column(DateTime(timezone=True))
    next_followup_date = Column(DateTime(timezone=True))
    assigned_to = Column(String(100))  # Email del agente asignado
    
    # ==========================================
    # Marketing Attribution
    # ==========================================
    source = Column(String(100))  # web, referral, facebook_ad, google_ad
    utm_source = Column(String(100))
    utm_medium = Column(String(100))
    utm_campaign = Column(String(100))
    landing_page = Column(String(500))
    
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
    converted_at = Column(DateTime(timezone=True))  # Fecha de conversión
    
    # ==========================================
    # Methods
    # ==========================================
    
    def __repr__(self):
        return f"<RentToOwnLead(id={self.id}, email='{self.email}', status='{self.status}')>"
    
    @property
    def is_qualified(self) -> bool:
        """Verifica si el lead está calificado"""
        return self.status in ["qualified", "nurturing"]
    
    @property
    def is_converted(self) -> bool:
        """Verifica si el lead se convirtió en cliente"""
        return self.status == "converted"

