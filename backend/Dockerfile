# ============================================
# Stage 1: Builder
# ============================================
FROM python:3.11-slim as builder

# Metadata
LABEL maintainer="viennify@example.com"
LABEL description="Viennify API - PropTech Marketplace"

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create virtualenv
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# Copy and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# ============================================
# Stage 2: Runtime
# ============================================
FROM python:3.11-slim

# Install runtime dependencies only
RUN apt-get update && apt-get install -y \
    libpq5 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy virtualenv from builder
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# Python environment
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONPATH=/app

# Create non-root user for security
RUN useradd -m -u 1000 viennify && \
    mkdir -p /app /app/uploads && \
    chown -R viennify:viennify /app

# Switch to non-root user
USER viennify
WORKDIR /app

# Copy application code
COPY --chown=viennify:viennify ./app ./app
COPY --chown=viennify:viennify ./alembic ./alembic
COPY --chown=viennify:viennify ./alembic.ini ./alembic.ini
COPY --chown=viennify:viennify ./scripts ./scripts

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Expose port
EXPOSE 8000

# Run FastAPI with Uvicorn
# Production: multiple workers
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]

