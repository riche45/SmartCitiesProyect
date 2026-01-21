"""
CRUD operations for Property Images
"""

from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.models.property_image import PropertyImage
from app.models.property import Property
from app.schemas.property_image import PropertyImageCreate, PropertyImageUpdate


def create_property_image(
    db: Session,
    property_id: int,
    image_in: PropertyImageCreate
) -> PropertyImage:
    """
    Crear una nueva imagen para una propiedad.
    Si is_main=True, desmarcar otras imágenes principales.
    """
    # Si esta imagen es principal, desmarcar las demás
    if image_in.is_main:
        db.query(PropertyImage).filter(
            PropertyImage.property_id == property_id
        ).update({"is_main": False})
        db.commit()
    
    # Crear nueva imagen
    db_image = PropertyImage(
        property_id=property_id,
        **image_in.model_dump()
    )
    db.add(db_image)
    db.commit()
    db.refresh(db_image)

    # Si esta imagen es principal, actualizar también la columna main_image de la propiedad
    if db_image.is_main:
        db.query(Property).filter(Property.id == property_id).update(
            {"main_image": db_image.url}
        )
        db.commit()

    return db_image


def get_property_images(
    db: Session,
    property_id: int,
    skip: int = 0,
    limit: int = 20
) -> list[PropertyImage]:
    """
    Obtener todas las imágenes de una propiedad ordenadas.
    """
    return db.query(PropertyImage).filter(
        PropertyImage.property_id == property_id
    ).order_by(
        PropertyImage.order.asc()
    ).offset(skip).limit(limit).all()


def get_property_image(
    db: Session,
    image_id: int
) -> Optional[PropertyImage]:
    """
    Obtener una imagen específica por ID.
    """
    return db.query(PropertyImage).filter(
        PropertyImage.id == image_id
    ).first()


def get_main_image(
    db: Session,
    property_id: int
) -> Optional[PropertyImage]:
    """
    Obtener la imagen principal de una propiedad.
    """
    return db.query(PropertyImage).filter(
        and_(
            PropertyImage.property_id == property_id,
            PropertyImage.is_main == True
        )
    ).first()


def update_property_image(
    db: Session,
    image_id: int,
    image_update: PropertyImageUpdate
) -> Optional[PropertyImage]:
    """
    Actualizar una imagen existente.
    Si se marca como principal, desmarcar las demás.
    """
    db_image = get_property_image(db, image_id)
    if not db_image:
        return None
    
    # Si se marca como principal, desmarcar otras
    if image_update.is_main and not db_image.is_main:
        db.query(PropertyImage).filter(
            PropertyImage.property_id == db_image.property_id
        ).update({"is_main": False})
        db.commit()
    
    # Actualizar campos
    update_data = image_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_image, field, value)
    
    db.commit()
    db.refresh(db_image)
    return db_image


def delete_property_image(
    db: Session,
    image_id: int
) -> bool:
    """
    Eliminar una imagen.
    Si era la principal y hay más imágenes, marcar la primera como principal.
    """
    db_image = get_property_image(db, image_id)
    if not db_image:
        return False
    
    property_id = db_image.property_id
    was_main = db_image.is_main
    
    db.delete(db_image)
    db.commit()
    
    # Si era la principal, asignar una nueva imagen principal
    if was_main:
        remaining_images = get_property_images(db, property_id, limit=1)
        if remaining_images:
            new_main = remaining_images[0]
            new_main.is_main = True
            # Actualizar también main_image de la propiedad
            db.query(Property).filter(Property.id == property_id).update(
                {"main_image": new_main.url}
            )
            db.commit()
        else:
            # Si ya no quedan imágenes, limpiar main_image de la propiedad
            db.query(Property).filter(Property.id == property_id).update(
                {"main_image": None}
            )
            db.commit()
    
    return True


def reorder_images(
    db: Session,
    property_id: int,
    image_orders: list[dict]
) -> bool:
    """
    Reordenar múltiples imágenes de una vez.
    image_orders: [{"image_id": 1, "order": 0}, {"image_id": 2, "order": 1}, ...]
    """
    try:
        for item in image_orders:
            image_id = item.get("image_id")
            new_order = item.get("order")
            
            if image_id and new_order is not None:
                db.query(PropertyImage).filter(
                    and_(
                        PropertyImage.id == image_id,
                        PropertyImage.property_id == property_id
                    )
                ).update({"order": new_order})
        
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"Error reordenando imágenes: {e}")
        return False


def count_property_images(
    db: Session,
    property_id: int
) -> int:
    """
    Contar cuántas imágenes tiene una propiedad.
    """
    return db.query(PropertyImage).filter(
        PropertyImage.property_id == property_id
    ).count()


def set_main_image(
    db: Session,
    image_id: int
) -> Optional[PropertyImage]:
    """
    Marcar una imagen específica como principal.
    """
    db_image = get_property_image(db, image_id)
    if not db_image:
        return None
    
    property_id = db_image.property_id

    # Desmarcar otras imágenes principales
    db.query(PropertyImage).filter(
        PropertyImage.property_id == property_id
    ).update({"is_main": False})
    
    # Marcar esta como principal
    db_image.is_main = True

    # Actualizar también la columna main_image de la propiedad
    db.query(Property).filter(Property.id == property_id).update(
        {"main_image": db_image.url}
    )

    db.commit()
    db.refresh(db_image)
    
    return db_image

