"""
CRUD Operations

CRUD = Create, Read, Update, Delete

Este módulo contiene todas las operaciones de base de datos
organizadas por entidad.

Patrón:
- Cada entidad tiene su propio archivo (user.py, property.py, etc.)
- Las funciones reciben la sesión de DB como primer parámetro
- Retornan objetos SQLAlchemy o None
"""

from app.crud.user import (
    get_user,
    get_user_by_email,
    get_users,
    create_user,
    update_user,
    authenticate_user,
)
from app.crud.property import (
    get_property,
    get_property_by_slug,
    get_properties,
    get_user_properties,
    get_featured_properties,
    get_similar_properties,
    create_property,
    update_property,
    delete_property,
    search_properties,
)
from app.crud.favorite import (
    get_favorite,
    get_user_favorite,
    get_user_favorites,
    check_is_favorite,
    create_favorite,
    update_favorite,
    delete_favorite,
)
from app.crud.valuation import (
    create_valuation,
    get_valuation_by_id,
    get_valuations_by_user,
    get_all_valuations,
    associate_valuations_to_user,
)

__all__ = [
    # User CRUD
    "get_user",
    "get_user_by_email",
    "get_users",
    "create_user",
    "update_user",
    "authenticate_user",
    # Property CRUD
    "get_property",
    "get_property_by_slug",
    "get_properties",
    "get_user_properties",
    "get_featured_properties",
    "get_similar_properties",
    "create_property",
    "update_property",
    "delete_property",
    "search_properties",
    # Favorite CRUD
    "get_favorite",
    "get_user_favorite",
    "get_user_favorites",
    "check_is_favorite",
    "create_favorite",
    "update_favorite",
    "delete_favorite",
    # Valuation CRUD
    "create_valuation",
    "get_valuation_by_id",
    "get_valuations_by_user",
    "get_all_valuations",
    "associate_valuations_to_user",
]

