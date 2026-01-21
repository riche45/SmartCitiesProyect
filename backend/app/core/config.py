"""
Configuración de la aplicación usando Pydantic Settings

Este módulo gestiona todas las variables de entorno y configuraciones
de manera type-safe con Pydantic.
"""

from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """
    Configuración principal de la aplicación
    
    Todas las variables se cargan automáticamente desde:
    1. Variables de entorno del sistema
    2. Archivo .env (si existe)
    3. Valores por defecto definidos aquí
    """
    
    # ==========================================
    # Application
    # ==========================================
    PROJECT_NAME: str = "Viennify API"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "API para marketplace de propiedades con valoración ML"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = False
    
    # ==========================================
    # Database
    # ==========================================
    DATABASE_URL: str = "postgresql://viennify:viennify123@localhost:5432/viennify"
    DB_ECHO: bool = False  # Log SQL queries (solo para debug)
    
    # ==========================================
    # Redis
    # ==========================================
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # ==========================================
    # Security & Authentication
    # ==========================================
    SECRET_KEY: str = "change-this-to-a-random-secret-key-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # ==========================================
    # CORS - Acepta string separado por comas
    # ==========================================
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:3001"
    
    @property
    def allowed_origins_list(self) -> List[str]:
        """Retorna ALLOWED_ORIGINS como lista"""
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]
    
    # ==========================================
    # Pagination
    # ==========================================
    DEFAULT_PAGE_SIZE: int = 20
    MAX_PAGE_SIZE: int = 100
    
    # ==========================================
    # File Upload
    # ==========================================
    UPLOAD_DIR: str = "./uploads"
    MAX_UPLOAD_SIZE: int = 10485760  # 10MB
    ALLOWED_EXTENSIONS: str = "jpg,jpeg,png,webp"
    
    @property
    def allowed_extensions_list(self) -> List[str]:
        """Retorna ALLOWED_EXTENSIONS como lista"""
        return [ext.strip() for ext in self.ALLOWED_EXTENSIONS.split(",") if ext.strip()]
    
    # ==========================================
    # Email (futuro)
    # ==========================================
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    EMAILS_FROM_EMAIL: str = "noreply@viennify.com"
    EMAILS_FROM_NAME: str = "Viennify"
    
    # ==========================================
    # Machine Learning (futuro)
    # ==========================================
    ML_MODEL_PATH: str = "./models/valuation_model.pkl"
    ML_API_URL: str = ""
    
    # ==========================================
    # External APIs (futuro)
    # ==========================================
    MAPBOX_TOKEN: str = ""
    GOOGLE_MAPS_API_KEY: str = ""
    
    # ==========================================
    # Monitoring
    # ==========================================
    SENTRY_DSN: str = ""
    LOG_LEVEL: str = "INFO"
    
    class Config:
        """Configuración de Pydantic"""
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


# Instancia global de settings
settings = Settings()


# Utilidades

def get_database_url() -> str:
    """Retorna la URL de la base de datos"""
    return settings.DATABASE_URL


def is_development() -> bool:
    """Verifica si estamos en modo desarrollo"""
    return settings.DEBUG


def is_production() -> bool:
    """Verifica si estamos en modo producción"""
    return not settings.DEBUG

