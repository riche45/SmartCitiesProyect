"""
Valuation Endpoints

Endpoints para gestionar valoraciones de propiedades con IA/ML.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from decimal import Decimal

from app import crud, schemas
from app.api import deps
from app.models.user import User

router = APIRouter()


@router.post("/", response_model=schemas.ValuationResult, status_code=status.HTTP_201_CREATED)
def create_valuation(
    valuation_in: schemas.ValuationCreate,
    db: Session = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_optional_current_user),
):
    """
    Crear una nueva valoración de propiedad.
    
    - **Public endpoint**: No requiere autenticación (lead generation)
    - Si el usuario está autenticado, se asocia la valoración a su cuenta
    - La valoración se procesa inmediatamente con el modelo ML (futuro)
    - Por ahora retorna una estimación mock basada en precio/m² promedio
    
    Returns:
        ValuationResult: Resultado de la valoración con precio estimado y oferta de Viennify
    """
    
    # Crear valoración en DB
    user_id = current_user.id if current_user else None
    valuation = crud.create_valuation(
        db=db,
        valuation_data=valuation_in,
        user_id=user_id
    )
    
    # ESTRATEGIA DEL SEÑUELO: Calcular ofertas basadas en el valor REAL
    # (no en el valor conservador que ve el usuario)
    if valuation.estimated_value and valuation.features_used:
        # Extraer valor real del modelo ML (guardado en features_used)
        real_market_value = valuation.features_used.get("real_market_value", float(valuation.estimated_value))
        
        # OFERTA ESTÁNDAR: ~94.6% del valor real
        # Al usuario le parece ~102% de lo que ve (por encima del "mercado")
        standard_offer = real_market_value * 0.946
        
        # OFERTA PREMIUM (tiempo limitado): ~98% del valor real
        # Al usuario le parece ~105.7% de lo que ve (muy por encima)
        premium_offer = real_market_value * 0.98
        
        # Añadir campos calculados al response
        result = schemas.ValuationResult.from_orm(valuation)
        result.viennify_offer = Decimal(str(round(standard_offer, 2)))
        result.viennify_offer_percentage = round((standard_offer / float(valuation.estimated_value)), 4)
        result.viennify_premium_offer = Decimal(str(round(premium_offer, 2)))
        result.premium_offer_percentage = round((premium_offer / float(valuation.estimated_value)), 4)
        result.premium_offer_expires_hours = 72  # 3 días
        
        return result
    
    return schemas.ValuationResult.from_orm(valuation)


@router.get("/{valuation_id}", response_model=schemas.ValuationResult)
def get_valuation(
    valuation_id: int,
    db: Session = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_optional_current_user),
):
    """
    Obtener una valoración específica por ID.
    
    - Si el usuario está autenticado, puede ver sus propias valoraciones
    - Los admins pueden ver cualquier valoración
    """
    
    valuation = crud.get_valuation_by_id(db=db, valuation_id=valuation_id)
    
    if not valuation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Valuation not found"
        )
    
    # Verificar permisos
    if current_user:
        # Si está autenticado, verificar que sea el dueño o admin
        if valuation.user_id != current_user.id and not current_user.is_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to view this valuation"
            )
    else:
        # Si no está autenticado, solo puede ver valoraciones sin usuario asignado
        if valuation.user_id is not None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Authentication required to view this valuation"
            )
    
    # Calcular ofertas con estrategia del señuelo
    if valuation.estimated_value and valuation.features_used:
        real_market_value = valuation.features_used.get("real_market_value", float(valuation.estimated_value))
        
        standard_offer = real_market_value * 0.946
        premium_offer = real_market_value * 0.98
        
        result = schemas.ValuationResult.from_orm(valuation)
        result.viennify_offer = Decimal(str(round(standard_offer, 2)))
        result.viennify_offer_percentage = round((standard_offer / float(valuation.estimated_value)), 4)
        result.viennify_premium_offer = Decimal(str(round(premium_offer, 2)))
        result.premium_offer_percentage = round((premium_offer / float(valuation.estimated_value)), 4)
        result.premium_offer_expires_hours = 72
        
        return result
    
    return schemas.ValuationResult.from_orm(valuation)


@router.get("/", response_model=schemas.ValuationList)
def list_valuations(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
):
    """
    Listar valoraciones del usuario autenticado.
    
    - Requiere autenticación
    - Retorna las valoraciones del usuario actual
    - Soporte para paginación
    """
    
    # Si es admin, puede ver todas
    if current_user.is_admin:
        valuations, total = crud.get_all_valuations(db=db, skip=skip, limit=limit)
    else:
        # Usuario normal solo ve las suyas
        valuations, total = crud.get_valuations_by_user(
            db=db,
            user_id=current_user.id,
            skip=skip,
            limit=limit
        )
    
    # Calcular páginas
    pages = (total + limit - 1) // limit if limit > 0 else 1
    page = (skip // limit) + 1 if limit > 0 else 1
    
    return schemas.ValuationList(
        items=[schemas.ValuationBasic.from_orm(v) for v in valuations],
        total=total,
        page=page,
        size=limit,
        pages=pages
    )

