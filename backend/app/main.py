"""
FastAPI Application - Entry Point

Este es el punto de entrada principal de la API de Viennify.
Configura FastAPI con middleware, CORS, routers y handlers de errores.
"""

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.database import engine, Base

# Importar routers
from app.api.v1.router import api_router

# ==========================================
# Create FastAPI App
# ==========================================

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.DESCRIPTION,
    version=settings.VERSION,
    docs_url=f"{settings.API_V1_STR}/docs",      # Swagger UI
    redoc_url=f"{settings.API_V1_STR}/redoc",    # ReDoc
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# ==========================================
# CORS Middleware
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# ==========================================
# Security Middleware
# ==========================================

if not settings.DEBUG:
    # En producción, solo permitir hosts confiables
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=["*.viennify.com", "viennify.com"]
    )

# ==========================================
# Exception Handlers
# ==========================================

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Handler para errores de validación de Pydantic
    Retorna un JSON más amigable
    """
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "body": exc.body,
        }
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    """
    Handler para errores de base de datos
    """
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Database error occurred",
            "message": str(exc) if settings.DEBUG else "Internal server error"
        }
    )

# ==========================================
# Events
# ==========================================

@app.on_event("startup")
async def startup_event():
    """
    Se ejecuta al iniciar la aplicación
    
    Aquí puedes:
    - Verificar conexión a DB
    - Inicializar cache
    - Cargar modelos ML
    """
    print(f"🚀 Starting {settings.PROJECT_NAME} v{settings.VERSION}")
    print(f"📝 Documentation: http://localhost:8000{settings.API_V1_STR}/docs")
    print(f"🗄️  Database: {settings.DATABASE_URL.split('@')[1] if '@' in settings.DATABASE_URL else 'configured'}")
    
    # Verificar conexión a base de datos
    try:
        from sqlalchemy import text
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("✅ Database connection successful")
    except Exception as e:
        print(f"❌ Database connection failed: {e}")


@app.on_event("shutdown")
async def shutdown_event():
    """
    Se ejecuta al apagar la aplicación
    
    Aquí puedes:
    - Cerrar conexiones
    - Guardar estado
    - Cleanup de recursos
    """
    print(f"👋 Shutting down {settings.PROJECT_NAME}")

# ==========================================
# Include Routers
# ==========================================

app.include_router(
    api_router,
    prefix=settings.API_V1_STR
)

# ==========================================
# Root Endpoints
# ==========================================

@app.get("/")
async def root():
    """
    Root endpoint - Información básica de la API
    """
    return {
        "message": f"Welcome to {settings.PROJECT_NAME}",
        "version": settings.VERSION,
        "docs": f"{settings.API_V1_STR}/docs",
        "status": "online"
    }


@app.get("/health")
async def health_check():
    """
    Health check endpoint
    
    Usado por Docker healthcheck y load balancers
    para verificar que la aplicación está funcionando.
    """
    return {
        "status": "healthy",
        "version": settings.VERSION
    }


@app.get("/api/health")
async def api_health_check():
    """
    API health check - Verifica conexión a base de datos
    """
    try:
        from sqlalchemy import text
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return {
        "status": "healthy",
        "version": settings.VERSION,
        "database": db_status
    }


# ==========================================
# Run with: uvicorn app.main:app --reload
# ==========================================

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower()
    )

