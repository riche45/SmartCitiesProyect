"""
Property Image Model

Modelo para manejar múltiples imágenes por propiedad.
Cada propiedad puede tener entre 1-20 imágenes.
"""

from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, 
    ForeignKey, Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base


class PropertyImage(Base):
    """
    Modelo de Imagen de Propiedad
    
    Permite que cada propiedad tenga múltiples imágenes con metadatos.
    
    Attributes:
        id: Identificador único
        property_id: ID de la propiedad
        url: URL de la imagen (Cloudinary, S3, etc.)
        cloudinary_public_id: ID público de Cloudinary (para eliminación)
        order: Orden de visualización (0 = primera)
        caption: Descripción opcional de la imagen
        image_type: Tipo de imagen (exterior, interior, floorplan, amenity)
        is_main: Si es la imagen principal (solo una por propiedad)
        width: Ancho original en píxeles
        height: Alto original en píxeles
        file_size: Tamaño del archivo en bytes
    """
    
    __tablename__ = "property_images"
    
    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)
    
    # ==========================================
    # Foreign Keys
    # ==========================================
    property_id = Column(
        Integer,
        ForeignKey("properties.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    
    # ==========================================
    # Image Details
    # ==========================================
    url = Column(String(500), nullable=False)
    cloudinary_public_id = Column(String(255))  # Para Cloudinary
    
    order = Column(Integer, default=0, nullable=False)
    caption = Column(Text)
    
    image_type = Column(
        String(50),
        default="interior"
    )  # exterior, interior, floorplan, amenity, other
    
    is_main = Column(Boolean, default=False, index=True)
    
    # ==========================================
    # Image Metadata
    # ==========================================
    width = Column(Integer)
    height = Column(Integer)
    file_size = Column(Integer)  # bytes
    format = Column(String(10))  # jpg, png, webp, etc.
    
    # ==========================================
    # Timestamps
    # ==========================================
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )
    
    # ==========================================
    # Relationships
    # ==========================================
    property = relationship(
        "Property",
        back_populates="images"
    )
    
    def __repr__(self):
        return f"<PropertyImage(id={self.id}, property_id={self.property_id}, type={self.image_type}, is_main={self.is_main})>"

