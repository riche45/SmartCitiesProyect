"""
Database configuration and session management

Este módulo configura SQLAlchemy para conectarse a PostgreSQL
y proporciona utilidades para gestionar sesiones de base de datos.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# ==========================================
# Engine Configuration
# ==========================================

engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,          # Verifica conexiones antes de usarlas
    pool_size=10,                # Número de conexiones en el pool
    max_overflow=20,             # Conexiones adicionales permitidas
    pool_recycle=3600,           # Reciclar conexiones cada hora
    echo=settings.DB_ECHO,       # Log de SQL queries (solo en debug)
)

# ==========================================
# Session Configuration
# ==========================================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# ==========================================
# Base Class for Models
# ==========================================

Base = declarative_base()

# ==========================================
# Dependency for FastAPI
# ==========================================

def get_db():
    """
    Dependency que proporciona una sesión de base de datos.
    
    Usage:
        @app.get("/items")
        def read_items(db: Session = Depends(get_db)):
            return db.query(Item).all()
    
    La sesión se cierra automáticamente después de cada request,
    incluso si hay una excepción.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ==========================================
# Database Utilities
# ==========================================

def init_db():
    """
    Inicializa la base de datos creando todas las tablas.
    
    Nota: En producción, usa Alembic para migraciones.
    """
    Base.metadata.create_all(bind=engine)


def drop_db():
    """
    ⚠️ CUIDADO: Elimina todas las tablas de la base de datos.
    
    Solo usar en desarrollo/testing.
    """
    Base.metadata.drop_all(bind=engine)

