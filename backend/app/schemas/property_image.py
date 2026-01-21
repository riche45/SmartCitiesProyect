"""
Property Image Schemas

Esquemas de Pydantic para validación y serialización de imágenes de propiedades.
"""

from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field, HttpUrl


# Tipos de imagen disponibles
ImageType = Literal["exterior", "interior", "floorplan", "amenity", "other"]


class PropertyImageBase(BaseModel):
    """Schema base para imágenes de propiedades"""
    caption: Optional[str] = Field(None, max_length=200, description="Descripción de la imagen")
    image_type: ImageType = Field("interior", description="Tipo de imagen")
    order: int = Field(0, ge=0, le=19, description="Orden de visualización (0-19)")
    is_main: bool = Field(False, description="Si es la imagen principal")


class PropertyImageCreate(PropertyImageBase):
    """Schema para crear una nueva imagen"""
    url: str = Field(..., max_length=500, description="URL de la imagen")
    cloudinary_public_id: Optional[str] = Field(None, max_length=255)
    width: Optional[int] = Field(None, gt=0)
    height: Optional[int] = Field(None, gt=0)
    file_size: Optional[int] = Field(None, gt=0, description="Tamaño en bytes")
    format: Optional[str] = Field(None, max_length=10, description="Formato (jpg, png, webp)")


class PropertyImageUpdate(BaseModel):
    """Schema para actualizar una imagen existente"""
    caption: Optional[str] = Field(None, max_length=200)
    image_type: Optional[ImageType] = None
    order: Optional[int] = Field(None, ge=0, le=19)
    is_main: Optional[bool] = None


class PropertyImageResponse(PropertyImageBase):
    """Schema de respuesta para una imagen"""
    id: int
    property_id: int
    url: str
    cloudinary_public_id: Optional[str] = None
    width: Optional[int] = None
    height: Optional[int] = None
    file_size: Optional[int] = None
    format: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PropertyImageListResponse(BaseModel):
    """Schema de respuesta para lista de imágenes"""
    items: list[PropertyImageResponse]
    total: int


class PropertyImageUploadResponse(BaseModel):
    """Schema de respuesta después de subir una imagen"""
    success: bool
    message: str
    image: Optional[PropertyImageResponse] = None
    url: Optional[str] = None


class PropertyImageDeleteResponse(BaseModel):
    """Schema de respuesta después de eliminar una imagen"""
    success: bool
    message: str
    deleted_image_id: int


class PropertyImageReorderRequest(BaseModel):
    """Schema para reordenar múltiples imágenes"""
    image_orders: list[dict[str, int]] = Field(
        ...,
        description="Lista de {image_id: new_order}",
        example=[{"image_id": 1, "order": 0}, {"image_id": 2, "order": 1}]
    )
    
    class Config:
        json_schema_extra = {
            "example": {
                "image_orders": [
                    {"image_id": 1, "order": 0},
                    {"image_id": 2, "order": 1},
                    {"image_id": 3, "order": 2}
                ]
            }
        }


class CloudinaryUploadParams(BaseModel):
    """Parámetros para configurar upload a Cloudinary"""
    folder: str = Field("viennify/properties", description="Carpeta en Cloudinary")
    transformation: Optional[str] = Field(None, description="Transformaciones a aplicar")
    quality: str = Field("auto:good", description="Calidad de compresión")
    fetch_format: str = Field("auto", description="Formato de salida automático")

