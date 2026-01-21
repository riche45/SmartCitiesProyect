"""
API v1 Router

Router principal que agrupa todos los endpoints de la API v1.

Organización:
- /auth/*       → Autenticación (login, register, refresh)
- /users/*      → Usuarios y perfiles
- /properties/* → Propiedades (CRUD completo)
- /favorites/*  → Favoritos del usuario
- /subscriptions/* → Suscripciones por m² (próximamente)
"""

from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, properties, favorites, valuations, agent_leads, subscriptions, conversations, messages, property_images, zone_rental_prices

# Router principal de v1
api_router = APIRouter()

# Incluir sub-routers con sus prefijos y tags
# Los tags organizan los endpoints en Swagger UI

api_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["🔐 Autenticación"]
)

api_router.include_router(
    users.router,
    prefix="/users",
    tags=["👤 Usuarios"]
)

api_router.include_router(
    properties.router,
    prefix="/properties",
    tags=["🏠 Propiedades"]
)

api_router.include_router(
    favorites.router,
    prefix="/favorites",
    tags=["❤️ Favoritos"]
)

api_router.include_router(
    valuations.router,
    prefix="/valuations",
    tags=["📈 Valoraciones ML"]
)

api_router.include_router(
    agent_leads.router,
    prefix="/agent/leads",
    tags=["👥 Leads (Agentes)"]
)

api_router.include_router(
    subscriptions.router,
    prefix="/subscriptions",
    tags=["📊 Suscripciones"]
)

api_router.include_router(
    conversations.router,
    prefix="/conversations",
    tags=["💬 Conversaciones"]
)

api_router.include_router(
    messages.router,
    prefix="/messages",
    tags=["📝 Mensajes"]
)

api_router.include_router(
    property_images.router,
    prefix="",
    tags=["📸 Imágenes de Propiedades"]
)

api_router.include_router(
    zone_rental_prices.router,
    prefix="/admin/zone-prices",
    tags=["⚙️ Admin - Precios por Zona"]
)



