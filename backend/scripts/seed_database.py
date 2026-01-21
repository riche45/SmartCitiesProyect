#!/usr/bin/env python3
"""
Seed Database Script

Este script pobla la base de datos con datos de prueba para desarrollo.
Crea usuarios agentes y propiedades de ejemplo.
"""

import sys
import os
from pathlib import Path

# Agregar el directorio padre al path para importar módulos
backend_dir = Path(__file__).parent.parent
sys.path.insert(0, str(backend_dir))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models.user import User
from app.models.property import Property
from app.core.security import get_password_hash
import logging

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Datos de prueba
TEST_AGENTS = [
    {
        "email": "agent1@viennify.com",
        "password": "agent123",
        "full_name": "María González",
        "phone": "+34 600 123 456",
        "company_name": "Inmobiliaria Madrid Centro",
        "license_number": "LIC-AG-001",
        "bio": "Especialista en propiedades de lujo en Madrid. Más de 10 años de experiencia.",
        "role": "agent"
    },
    {
        "email": "agent2@viennify.com",
        "password": "agent123",
        "full_name": "Carlos Rodríguez",
        "phone": "+34 600 654 321",
        "company_name": "Propiedades Valencia",
        "license_number": "LIC-AG-002",
        "bio": "Experto en alquileres residenciales en Valencia. Atención personalizada.",
        "role": "agent"
    },
    {
        "email": "agent3@viennify.com",
        "password": "agent123",
        "full_name": "Ana López",
        "phone": "+34 600 987 654",
        "company_name": "Barcelona Real Estate",
        "license_number": "LIC-AG-003",
        "bio": "Especialista en estudios y apartamentos céntricos en Barcelona.",
        "role": "agent"
    }
]

TEST_USERS = [
    {
        "email": "user1@viennify.com",
        "password": "user123",
        "full_name": "Juan Pérez",
        "phone": "+34 600 111 222",
        "role": "user"
    },
    {
        "email": "user2@viennify.com",
        "password": "user123",
        "full_name": "Laura Martínez",
        "phone": "+34 600 333 444",
        "role": "user"
    }
]

TEST_PROPERTIES = [
    # Propiedades del Agente 1 (Madrid)
    {
        "agent_email": "agent1@viennify.com",
        "title": "Apartamento moderno en el centro",
        "description": "Hermoso apartamento completamente reformado en el corazón de Madrid. Excelente ubicación cerca de la Gran Vía, con todas las comodidades modernas.",
        "price": 350000.00,
        "listing_type": "sale",
        "property_type": "apartment",
        "bedrooms": 3,
        "bathrooms": 2.0,
        "square_meters": 120.0,
        "address": "Calle Gran Vía, 45",
        "city": "Madrid",
        "neighborhood": "Centro",
        "district": "Centro",
        "postal_code": "28013",
        "latitude": 40.4168,
        "longitude": -3.7038,
        "amenities": {
            "has_elevator": True,
            "has_parking": False,
            "has_pool": False,
            "has_gym": False,
            "has_terrace": True,
            "terrace_sqm": 8.0,
            "has_garden": False,
            "has_storage": True,
            "has_air_conditioning": True,
            "has_heating": True,
            "heating_type": "central",
            "is_furnished": False,
            "pets_allowed": True,
            "is_accessible": True
        },
        "status": "active",
        "year_built": 2018,
        "condition": "good",
        "energy_rating": "B",
        "views_count": 145,
        "favorites_count": 12
    },
    {
        "agent_email": "agent2@viennify.com",
        "title": "Chalet con jardín en las afueras",
        "description": "Precioso chalet independiente con jardín privado, ideal para familias. Amplios espacios, garaje doble y zona de juegos para niños.",
        "price": 2500.00,
        "listing_type": "rent",
        "property_type": "house",
        "bedrooms": 4,
        "bathrooms": 3.0,
        "square_meters": 250.0,
        "address": "Avenida de la Constitución, 123",
        "city": "Valencia",
        "neighborhood": "Benimaclet",
        "district": "Benimaclet",
        "postal_code": "46020",
        "latitude": 39.4840,
        "longitude": -0.3763,
        "amenities": {
            "has_elevator": False,
            "has_parking": True,
            "parking_spaces": 2,
            "has_pool": False,
            "has_gym": False,
            "has_terrace": False,
            "has_garden": True,
            "garden_sqm": 150.0,
            "has_storage": True,
            "has_air_conditioning": True,
            "has_heating": True,
            "heating_type": "individual",
            "is_furnished": True,
            "pets_allowed": True,
            "is_accessible": False
        },
        "status": "active",
        "year_built": 2015,
        "condition": "good",
        "energy_rating": "C",
        "views_count": 89,
        "favorites_count": 7
    },
    {
        "agent_email": "agent3@viennify.com",
        "title": "Estudio céntrico",
        "description": "Acogedor estudio completamente equipado en el centro de Barcelona. Perfecto para estudiantes o profesionales jóvenes.",
        "price": 180000.00,
        "listing_type": "sale",
        "property_type": "studio",
        "bedrooms": 1,
        "bathrooms": 1.0,
        "square_meters": 45.0,
        "address": "Carrer de Ferran, 25",
        "city": "Barcelona",
        "neighborhood": "Gothic Quarter",
        "district": "Ciutat Vella",
        "postal_code": "08002",
        "latitude": 41.3833,
        "longitude": 2.1833,
        "amenities": {
            "has_elevator": True,
            "has_parking": False,
            "has_pool": False,
            "has_gym": False,
            "has_terrace": False,
            "has_garden": False,
            "has_storage": False,
            "has_air_conditioning": False,
            "has_heating": False,
            "is_furnished": True,
            "pets_allowed": False,
            "is_accessible": True
        },
        "status": "active",
        "year_built": 1995,
        "condition": "good",
        "energy_rating": "D",
        "views_count": 34,
        "favorites_count": 3
    },
    # Más propiedades para tener variedad
    {
        "agent_email": "agent1@viennify.com",
        "title": "Ático con terraza en Malasaña",
        "description": "Espectacular ático dúplex con terraza privada en el vibrante barrio de Malasaña. Reformado recientemente con materiales de primera calidad.",
        "price": 450000.00,
        "listing_type": "sale",
        "property_type": "penthouse",
        "bedrooms": 2,
        "bathrooms": 2.0,
        "square_meters": 95.0,
        "address": "Calle de Velarde, 8",
        "city": "Madrid",
        "neighborhood": "Malasaña",
        "district": "Centro",
        "postal_code": "28004",
        "latitude": 40.4277,
        "longitude": -3.7025,
        "amenities": {
            "has_elevator": True,
            "has_parking": False,
            "has_pool": False,
            "has_gym": False,
            "has_terrace": True,
            "terrace_sqm": 25.0,
            "has_garden": False,
            "has_storage": False,
            "has_air_conditioning": True,
            "has_heating": True,
            "heating_type": "central",
            "is_furnished": False,
            "pets_allowed": True,
            "is_accessible": False
        },
        "status": "active",
        "year_built": 2020,
        "condition": "new",
        "energy_rating": "A",
        "views_count": 203,
        "favorites_count": 18
    },
    {
        "agent_email": "agent2@viennify.com",
        "title": "Piso familiar en Ruzafa",
        "description": "Amplio piso familiar de 4 habitaciones en el trendy barrio de Ruzafa. Cocina completamente equipada y balcón con vistas.",
        "price": 1900.00,
        "listing_type": "rent",
        "property_type": "apartment",
        "bedrooms": 4,
        "bathrooms": 2.0,
        "square_meters": 110.0,
        "address": "Calle del Doctor Serrano, 15",
        "city": "Valencia",
        "neighborhood": "Ruzafa",
        "district": "València",
        "postal_code": "46006",
        "latitude": 39.4640,
        "longitude": -0.3754,
        "amenities": {
            "has_elevator": True,
            "has_parking": False,
            "has_pool": False,
            "has_gym": False,
            "has_terrace": False,
            "has_garden": False,
            "has_storage": True,
            "has_air_conditioning": False,
            "has_heating": True,
            "heating_type": "individual",
            "is_furnished": True,
            "pets_allowed": True,
            "is_accessible": True
        },
        "status": "active",
        "year_built": 2010,
        "condition": "good",
        "energy_rating": "B",
        "views_count": 156,
        "favorites_count": 14
    }
]

def create_slug(title: str) -> str:
    """Crear un slug URL-friendly a partir del título"""
    import re
    from unidecode import unidecode

    # Convertir a minúsculas y quitar acentos
    slug = unidecode(title.lower())

    # Reemplazar caracteres no alfanuméricos con guiones
    slug = re.sub(r'[^a-z0-9]+', '-', slug)

    # Quitar guiones al inicio y final
    slug = slug.strip('-')

    return slug

def seed_database():
    """Función principal para poblar la base de datos"""
    logger.info("🚀 Iniciando seeding de base de datos...")

    db = SessionLocal()
    try:
        # Crear tablas si no existen
        from app.models import user, property, conversation, message, favorite, subscription, rent_to_own_lead, valuation
        logger.info("✅ Tablas verificadas/creadas")

        # Crear agentes
        logger.info("👥 Creando agentes...")
        agents_created = 0
        agent_map = {}  # email -> user_id

        for agent_data in TEST_AGENTS:
            # Verificar si el agente ya existe
            existing_agent = db.query(User).filter(User.email == agent_data["email"]).first()
            if existing_agent:
                logger.info(f"   ⚠️  Agente {agent_data['email']} ya existe, saltando...")
                agent_map[agent_data["email"]] = existing_agent.id
                continue

            # Crear nuevo agente
            agent = User(
                email=agent_data["email"],
                hashed_password=get_password_hash(agent_data["password"]),
                full_name=agent_data["full_name"],
                phone=agent_data["phone"],
                company_name=agent_data.get("company_name"),
                license_number=agent_data.get("license_number"),
                bio=agent_data.get("bio"),
                role=agent_data["role"],
                is_active=True,
                is_verified=True
            )

            db.add(agent)
            db.flush()  # Para obtener el ID
            agent_map[agent_data["email"]] = agent.id
            agents_created += 1
            logger.info(f"   ✅ Creado agente: {agent.full_name}")

        # Crear usuarios normales
        logger.info("👤 Creando usuarios...")
        users_created = 0

        for user_data in TEST_USERS:
            # Verificar si el usuario ya existe
            existing_user = db.query(User).filter(User.email == user_data["email"]).first()
            if existing_user:
                logger.info(f"   ⚠️  Usuario {user_data['email']} ya existe, saltando...")
                continue

            # Crear nuevo usuario
            user = User(
                email=user_data["email"],
                hashed_password=get_password_hash(user_data["password"]),
                full_name=user_data["full_name"],
                phone=user_data["phone"],
                role=user_data["role"],
                is_active=True,
                is_verified=True
            )

            db.add(user)
            users_created += 1
            logger.info(f"   ✅ Creado usuario: {user.full_name}")

        # Crear propiedades
        logger.info("🏠 Creando propiedades...")
        properties_created = 0

        for prop_data in TEST_PROPERTIES:
            agent_id = agent_map.get(prop_data["agent_email"])
            if not agent_id:
                logger.error(f"   ❌ No se encontró agente para {prop_data['agent_email']}")
                continue

            # Verificar si la propiedad ya existe (por título)
            existing_prop = db.query(Property).filter(
                Property.title == prop_data["title"],
                Property.owner_id == agent_id
            ).first()

            if existing_prop:
                logger.info(f"   ⚠️  Propiedad '{prop_data['title']}' ya existe, saltando...")
                continue

            # Crear nueva propiedad
            property_obj = Property(
                title=prop_data["title"],
                slug=create_slug(prop_data["title"]),
                description=prop_data["description"],
                price=prop_data["price"],
                listing_type=prop_data["listing_type"],
                property_type=prop_data["property_type"],
                bedrooms=prop_data["bedrooms"],
                bathrooms=prop_data["bathrooms"],
                square_meters=prop_data["square_meters"],
                address=prop_data["address"],
                city=prop_data["city"],
                neighborhood=prop_data["neighborhood"],
                district=prop_data["district"],
                postal_code=prop_data["postal_code"],
                latitude=prop_data["latitude"],
                longitude=prop_data["longitude"],
                amenities=prop_data["amenities"],
                status=prop_data["status"],
                year_built=prop_data.get("year_built"),
                condition=prop_data.get("condition"),
                energy_rating=prop_data.get("energy_rating"),
                views_count=prop_data.get("views_count", 0),
                favorites_count=prop_data.get("favorites_count", 0),
                owner_id=agent_id
            )

            # Calcular precio por m²
            if property_obj.square_meters and property_obj.square_meters > 0:
                property_obj.price_per_sqm = float(property_obj.price) / property_obj.square_meters

            db.add(property_obj)
            properties_created += 1
            logger.info(f"   ✅ Creada propiedad: {property_obj.title}")

        # Commit de todos los cambios
        db.commit()

        # Resumen
        logger.info("🎉 Seeding completado exitosamente!")
        logger.info(f"   👥 Agentes creados: {agents_created}")
        logger.info(f"   👤 Usuarios creados: {users_created}")
        logger.info(f"   🏠 Propiedades creadas: {properties_created}")

        # Mostrar credenciales de acceso
        logger.info("\n🔑 Credenciales de prueba:")
        for agent in TEST_AGENTS:
            logger.info(f"   Agente: {agent['email']} / {agent['password']}")
        for user in TEST_USERS:
            logger.info(f"   Usuario: {user['email']} / {user['password']}")

    except Exception as e:
        logger.error(f"❌ Error durante el seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
