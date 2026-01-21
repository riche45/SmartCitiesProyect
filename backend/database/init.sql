-- ============================================
-- Viennify Database Initialization Script
-- ============================================
-- Este script se ejecuta automáticamente cuando
-- Docker crea el contenedor de PostgreSQL por primera vez

-- Extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";      -- Para generar UUIDs
CREATE EXTENSION IF NOT EXISTS "pg_trgm";        -- Para búsqueda de texto similar
CREATE EXTENSION IF NOT EXISTS "unaccent";       -- Para búsqueda sin acentos

-- Nota: PostGIS se instalará cuando sea necesario para mapas
-- CREATE EXTENSION IF NOT EXISTS "postgis";

-- Configuración de timezone
SET timezone = 'UTC';

-- Mensaje de confirmación
SELECT 'Database initialized successfully' AS status;

