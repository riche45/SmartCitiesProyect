"""
Valuation CRUD Operations

Operaciones CRUD para gestionar valoraciones de propiedades.
"""

from sqlalchemy.orm import Session
from typing import Optional, List
from decimal import Decimal

from app.models.valuation import Valuation
from app.schemas.valuation import ValuationCreate


def create_valuation(db: Session, valuation_data: ValuationCreate, user_id: Optional[int] = None) -> Valuation:
    """
    Crea una nueva valoración en la base de datos.
    
    Por ahora, crea un registro "pending" que luego será procesado por el modelo ML.
    En el futuro, aquí se llamará al modelo de ML para generar la valoración.
    
    Args:
        db: Sesión de base de datos
        valuation_data: Datos de la propiedad a valorar
        user_id: ID del usuario (opcional, puede ser anónimo)
    
    Returns:
        Valuation: Valoración creada
    """
    
    # Construir amenities JSON
    amenities = {
        "has_parking": valuation_data.has_parking,
        "has_terrace": valuation_data.has_terrace,
        "has_pool": valuation_data.has_pool,
    }
    
    # Crear valoración (por ahora sin estimación ML)
    db_valuation = Valuation(
        user_id=user_id,
        # Location
        city=valuation_data.city,
        neighborhood=valuation_data.neighborhood,
        district=valuation_data.district,
        postal_code=valuation_data.postal_code,
        address=valuation_data.address,
        # Characteristics
        property_type=valuation_data.property_type,
        square_meters=valuation_data.square_meters,
        bedrooms=valuation_data.bedrooms,
        bathrooms=valuation_data.bathrooms,
        # Building
        floor_number=valuation_data.floor_number,
        year_built=valuation_data.year_built,
        has_elevator=1 if valuation_data.has_elevator else 0,
        # Condition
        condition=valuation_data.condition,
        # Amenities
        amenities=amenities,
        # Contact info (for lead generation)
        contact_name=valuation_data.contact_name,
        contact_email=valuation_data.contact_email,
        contact_phone=valuation_data.contact_phone,
        # Status
        status="pending",  # Cambiar a "completed" cuando tengamos ML
        model_version="mock-v0.1",  # Versión mock
    )
    
    # TODO: Cuando tengamos el modelo ML, aquí calcularemos:
    # - estimated_value
    # - confidence_score
    # - price_range_min/max
    # - comparable_properties
    
    # Por ahora, generamos una valoración mock basada en precio/m² promedio
    # TODO: Cuando tengamos el modelo ML, aquí recibiremos el valor real calculado por la IA
    avg_price_per_sqm = _get_avg_price_per_sqm(valuation_data.city, valuation_data.property_type)
    
    # VALOR REAL calculado por IA (en el futuro)
    # Este es el valor que la IA determina como precio justo de mercado
    real_market_value = float(valuation_data.square_meters) * avg_price_per_sqm
    
    # ESTRATEGIA DEL SEÑUELO:
    # Mostramos al usuario un valor CONSERVADOR (93% del real) como "estimado"
    # Esto crea un anclaje psicológico más bajo
    conservative_value = real_market_value * 0.93
    
    # Guardamos ambos valores en la DB
    # estimated_value = lo que ve el usuario (conservador)
    # El valor REAL lo guardamos en los metadatos para cálculos internos
    db_valuation.estimated_value = Decimal(str(round(conservative_value, 2)))
    db_valuation.confidence_score = 0.97  # Alta confianza (95-98%)
    db_valuation.price_range_min = Decimal(str(round(conservative_value * 0.95, 2)))
    db_valuation.price_range_max = Decimal(str(round(conservative_value * 1.05, 2)))
    db_valuation.estimated_price_per_sqm = Decimal(str(round(avg_price_per_sqm, 2)))
    
    # Guardar valor real en features_used para uso interno
    db_valuation.features_used = {
        "real_market_value": round(real_market_value, 2),
        "conservative_multiplier": 0.93,
        "strategy": "decoy_effect"
    }
    
    db_valuation.status = "completed"
    
    db.add(db_valuation)
    db.commit()
    db.refresh(db_valuation)
    
    return db_valuation


def get_valuation_by_id(db: Session, valuation_id: int) -> Optional[Valuation]:
    """Obtiene una valoración por ID"""
    return db.query(Valuation).filter(Valuation.id == valuation_id).first()


def get_valuations_by_user(
    db: Session, 
    user_id: int, 
    skip: int = 0, 
    limit: int = 10
) -> tuple[List[Valuation], int]:
    """
    Obtiene las valoraciones de un usuario específico
    
    Returns:
        tuple: (list de valoraciones, total count)
    """
    query = db.query(Valuation).filter(Valuation.user_id == user_id)
    total = query.count()
    valuations = query.order_by(Valuation.created_at.desc()).offset(skip).limit(limit).all()
    return valuations, total


def get_all_valuations(
    db: Session,
    skip: int = 0,
    limit: int = 100
) -> tuple[List[Valuation], int]:
    """
    Obtiene todas las valoraciones (para admin)
    
    Returns:
        tuple: (list de valoraciones, total count)
    """
    query = db.query(Valuation)
    total = query.count()
    valuations = query.order_by(Valuation.created_at.desc()).offset(skip).limit(limit).all()
    return valuations, total


def associate_valuations_to_user(db: Session, email: str, user_id: int) -> int:
    """
    Asocia valoraciones existentes (leads) a un usuario recién registrado.
    
    Busca todas las valoraciones que tienen el mismo email pero no tienen user_id asignado,
    y las asocia al usuario.
    
    Args:
        db: Sesión de base de datos
        email: Email del usuario
        user_id: ID del usuario al que asociar las valoraciones
    
    Returns:
        int: Número de valoraciones asociadas
    """
    
    # Buscar valoraciones sin usuario con el mismo email de contacto
    valuations_to_update = db.query(Valuation).filter(
        Valuation.contact_email == email,
        Valuation.user_id.is_(None)
    ).all()
    
    # Asociar al usuario
    count = 0
    for valuation in valuations_to_update:
        valuation.user_id = user_id
        count += 1
    
    if count > 0:
        db.commit()
    
    return count


def _get_avg_price_per_sqm(city: str, property_type: str) -> float:
    """
    Función mock para obtener precio promedio por m² según ciudad y tipo.
    
    TODO: Reemplazar con cálculo real basado en datos de propiedades en DB
    o con el modelo de ML cuando esté disponible.
    
    Args:
        city: Ciudad de la propiedad
        property_type: Tipo de propiedad
    
    Returns:
        float: Precio promedio por m² en euros
    """
    
    # Precios mock por ciudad (€/m²)
    city_prices = {
        "madrid": 3500,
        "barcelona": 4200,
        "valencia": 2800,
        "sevilla": 2400,
        "málaga": 3000,
        "bilbao": 3300,
        "zaragoza": 2200,
    }
    
    # Multiplicadores por tipo de propiedad
    type_multipliers = {
        "penthouse": 1.3,
        "duplex": 1.2,
        "apartment": 1.0,
        "house": 1.1,
        "studio": 0.85,
    }
    
    base_price = city_prices.get(city.lower(), 2500)  # Default 2500 €/m²
    multiplier = type_multipliers.get(property_type.lower(), 1.0)
    
    return base_price * multiplier

