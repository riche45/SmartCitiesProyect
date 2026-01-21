"""
Property Images Endpoints

Endpoints para gestionar imágenes de propiedades.
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from typing import Optional, List

from app.api.deps import get_db, get_current_active_user, get_current_agent
from app.models.user import User
from app.models.property import Property
from app.schemas.property_image import (
    PropertyImageCreate,
    PropertyImageUpdate,
    PropertyImageResponse,
    PropertyImageListResponse,
    PropertyImageUploadResponse,
    PropertyImageDeleteResponse,
    PropertyImageReorderRequest,
)
from app.crud.property import get_property
from app.crud import property_image as crud_image
from app.core.cloudinary_config import cloudinary_service

router = APIRouter()


# Extensiones de imagen permitidas
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp", "gif"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def validate_image_file(file: UploadFile) -> None:
    """Validar que el archivo es una imagen válida"""
    # Validar extensión
    if not file.filename:
        raise HTTPException(status_code=400, detail="Nombre de archivo inválido")
    
    ext = file.filename.split(".")[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Extensión no permitida. Permitidas: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Validar tipo MIME
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")


@router.post(
    "/properties/{property_id}/images",
    response_model=PropertyImageUploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Subir imagen a propiedad"
)
async def upload_property_image(
    property_id: int,
    file: UploadFile = File(...),
    caption: Optional[str] = Form(None),
    image_type: str = Form("interior"),
    order: int = Form(0),
    is_main: bool = Form(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Subir una nueva imagen para una propiedad.
    Solo el propietario o admin puede subir imágenes.
    """
    # Verificar que la propiedad existe
    property = get_property(db, property_id)
    if not property:
        raise HTTPException(status_code=404, detail="Propiedad no encontrada")
    
    # Verificar permisos
    if property.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="No tienes permiso para modificar esta propiedad"
        )
    
    # Validar archivo
    validate_image_file(file)
    
    # Verificar límite de imágenes (máximo 20)
    current_count = crud_image.count_property_images(db, property_id)
    if current_count >= 20:
        raise HTTPException(
            status_code=400,
            detail="Máximo 20 imágenes por propiedad"
        )
    
    # Subir a Cloudinary
    upload_result = cloudinary_service.upload_image(
        file=file,
        folder=f"viennify/properties/{property_id}",
        property_id=property_id
    )
    
    if not upload_result.get("success"):
        raise HTTPException(
            status_code=500,
            detail=f"Error subiendo imagen: {upload_result.get('error')}"
        )
    
    # Crear registro en base de datos
    image_data = PropertyImageCreate(
        url=upload_result["url"],
        cloudinary_public_id=upload_result["public_id"],
        caption=caption,
        image_type=image_type,
        order=order,
        is_main=is_main,
        width=upload_result.get("width"),
        height=upload_result.get("height"),
        file_size=upload_result.get("file_size"),
        format=upload_result.get("format"),
    )
    
    db_image = crud_image.create_property_image(db, property_id, image_data)
    
    return PropertyImageUploadResponse(
        success=True,
        message="Imagen subida correctamente",
        image=PropertyImageResponse.model_validate(db_image),
        url=upload_result["url"]
    )


@router.get(
    "/properties/{property_id}/images",
    response_model=PropertyImageListResponse,
    summary="Listar imágenes de propiedad"
)
def list_property_images(
    property_id: int,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
):
    """
    Obtener todas las imágenes de una propiedad ordenadas.
    """
    # Verificar que la propiedad existe
    property = get_property(db, property_id)
    if not property:
        raise HTTPException(status_code=404, detail="Propiedad no encontrada")
    
    images = crud_image.get_property_images(db, property_id, skip, limit)
    total = crud_image.count_property_images(db, property_id)
    
    return PropertyImageListResponse(
        items=[PropertyImageResponse.model_validate(img) for img in images],
        total=total
    )


@router.patch(
    "/images/{image_id}",
    response_model=PropertyImageResponse,
    summary="Actualizar imagen"
)
def update_image(
    image_id: int,
    image_update: PropertyImageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Actualizar metadatos de una imagen.
    Solo el propietario o admin puede actualizar.
    """
    # Obtener imagen
    db_image = crud_image.get_property_image(db, image_id)
    if not db_image:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    
    # Verificar permisos
    property = get_property(db, db_image.property_id)
    if property.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="No tienes permiso para modificar esta imagen"
        )
    
    # Actualizar
    updated_image = crud_image.update_property_image(db, image_id, image_update)
    if not updated_image:
        raise HTTPException(status_code=404, detail="Error actualizando imagen")
    
    return PropertyImageResponse.model_validate(updated_image)


@router.delete(
    "/images/{image_id}",
    response_model=PropertyImageDeleteResponse,
    summary="Eliminar imagen"
)
def delete_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Eliminar una imagen de una propiedad.
    También elimina de Cloudinary.
    """
    # Obtener imagen
    db_image = crud_image.get_property_image(db, image_id)
    if not db_image:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    
    # Verificar permisos
    property = get_property(db, db_image.property_id)
    if property.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="No tienes permiso para eliminar esta imagen"
        )
    
    # Eliminar de Cloudinary si tiene public_id
    if db_image.cloudinary_public_id:
        cloudinary_result = cloudinary_service.delete_image(db_image.cloudinary_public_id)
        if not cloudinary_result.get("success"):
            print(f"Warning: No se pudo eliminar de Cloudinary: {cloudinary_result.get('error')}")
    
    # Eliminar de base de datos
    success = crud_image.delete_property_image(db, image_id)
    if not success:
        raise HTTPException(status_code=500, detail="Error eliminando imagen")
    
    return PropertyImageDeleteResponse(
        success=True,
        message="Imagen eliminada correctamente",
        deleted_image_id=image_id
    )


@router.post(
    "/properties/{property_id}/images/reorder",
    status_code=status.HTTP_200_OK,
    summary="Reordenar imágenes"
)
def reorder_property_images(
    property_id: int,
    reorder_data: PropertyImageReorderRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Reordenar múltiples imágenes de una vez.
    """
    # Verificar que la propiedad existe y permisos
    property = get_property(db, property_id)
    if not property:
        raise HTTPException(status_code=404, detail="Propiedad no encontrada")
    
    if property.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="No tienes permiso para modificar esta propiedad"
        )
    
    # Reordenar
    success = crud_image.reorder_images(db, property_id, reorder_data.image_orders)
    if not success:
        raise HTTPException(status_code=500, detail="Error reordenando imágenes")
    
    return {"success": True, "message": "Imágenes reordenadas correctamente"}


@router.post(
    "/images/{image_id}/set-main",
    response_model=PropertyImageResponse,
    summary="Marcar como imagen principal"
)
def set_main_property_image(
    image_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_agent),
):
    """
    Marcar una imagen como principal.
    Automáticamente desmarca otras imágenes principales.
    """
    # Obtener imagen
    db_image = crud_image.get_property_image(db, image_id)
    if not db_image:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")
    
    # Verificar permisos
    property = get_property(db, db_image.property_id)
    if property.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="No tienes permiso para modificar esta propiedad"
        )
    
    # Marcar como principal
    updated_image = crud_image.set_main_image(db, image_id)
    if not updated_image:
        raise HTTPException(status_code=500, detail="Error marcando imagen como principal")
    
    return PropertyImageResponse.model_validate(updated_image)

