"""
Pydantic Schemas

Los schemas definen la estructura de datos para:
- Validación de requests (entrada)
- Serialización de responses (salida)
- Documentación automática en Swagger

Diferencia entre Models y Schemas:
- Models (SQLAlchemy): Representan tablas en la DB
- Schemas (Pydantic): Validan datos de entrada/salida de la API
"""

from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserInDB,
)
from app.schemas.token import (
    Token,
    TokenPayload,
    RefreshToken,
)
from app.schemas.property import (
    PropertyCreate,
    PropertyUpdate,
    PropertyResponse,
    PropertyListItem,
    PropertyListResponse,
    PropertyFilter,
)
from app.schemas.favorite import (
    FavoriteCreate,
    FavoriteUpdate,
    FavoriteResponse,
    FavoriteWithProperty,
    FavoriteListResponse,
    FavoriteCheck,
)
from app.schemas.valuation import (
    ValuationCreate,
    ValuationResult,
    ValuationBasic,
    ValuationList,
)

__all__ = [
    # User
    "UserCreate",
    "UserUpdate", 
    "UserResponse",
    "UserInDB",
    # Token
    "Token",
    "TokenPayload",
    "RefreshToken",
    # Property
    "PropertyCreate",
    "PropertyUpdate",
    "PropertyResponse",
    "PropertyListItem",
    "PropertyListResponse",
    "PropertyFilter",
    # Favorite
    "FavoriteCreate",
    "FavoriteUpdate",
    "FavoriteResponse",
    "FavoriteWithProperty",
    "FavoriteListResponse",
    "FavoriteCheck",
    # Valuation
    "ValuationCreate",
    "ValuationResult",
    "ValuationBasic",
    "ValuationList",
]

