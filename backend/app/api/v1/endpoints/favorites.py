"""
Favorites Endpoints

Endpoints para gestión de propiedades favoritas.

Endpoints:
- GET    /favorites           → Listar mis favoritos
- POST   /favorites           → Agregar a favoritos
- GET    /favorites/check/{id} → Verificar si es favorito
- PUT    /favorites/{id}      → Actualizar notas
- DELETE /favorites/{id}      → Eliminar de favoritos
- POST   /favorites/toggle/{id} → Toggle favorito
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_active_user
from app.crud.favorite import (
    get_favorite,
    get_user_favorite,
    get_user_favorites,
    check_is_favorite,
    create_favorite,
    update_favorite,
    delete_favorite,
    delete_user_favorite,
)
from app.crud.property import get_property
from app.models.user import User
from app.schemas.favorite import (
    FavoriteCreate,
    FavoriteUpdate,
    FavoriteResponse,
    FavoriteWithProperty,
    FavoriteListResponse,
    FavoriteCheck,
)


router = APIRouter()


# ==========================================
# List Favorites
# ==========================================

@router.get(
    "/",
    response_model=FavoriteListResponse,
    summary="Listar mis favoritos",
)
def list_my_favorites(
    page: int = Query(1, ge=1, description="Número de página"),
    page_size: int = Query(20, ge=1, le=100, description="Favoritos por página"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Lista las propiedades favoritas del usuario autenticado.
    
    **Requiere autenticación.**
    
    Retorna los favoritos con información básica de cada propiedad
    para mostrar en cards/previews.
    
    **Response incluye por cada favorito:**
    - Info del favorito (id, notes, created_at)
    - Info de la propiedad (título, precio, ciudad, imagen, etc.)
    """
    skip = (page - 1) * page_size
    favorites, total = get_user_favorites(
        db, 
        user_id=current_user.id, 
        skip=skip, 
        limit=page_size
    )
    
    total_pages = (total + page_size - 1) // page_size
    
    return FavoriteListResponse(
        items=favorites,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


# ==========================================
# Add to Favorites
# ==========================================

@router.post(
    "/",
    response_model=FavoriteResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Agregar a favoritos",
)
def add_to_favorites(
    favorite_in: FavoriteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Agrega una propiedad a favoritos.
    
    **Requiere autenticación.**
    
    **Request:**
    ```json
    {
        "property_id": 1,
        "notes": "Me gusta la terraza"  // Opcional
    }
    ```
    
    **Errores:**
    - 404: Propiedad no existe
    - 400: Ya está en favoritos
    """
    # Verificar que la propiedad existe
    prop = get_property(db, favorite_in.property_id)
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    # Verificar que no esté ya en favoritos
    existing = get_user_favorite(db, current_user.id, favorite_in.property_id)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Esta propiedad ya está en tus favoritos"
        )
    
    favorite = create_favorite(db, current_user.id, favorite_in)
    return FavoriteResponse.model_validate(favorite)


# ==========================================
# Check if Favorite
# ==========================================

@router.get(
    "/check/{property_id}",
    response_model=FavoriteCheck,
    summary="Verificar si es favorito",
)
def check_favorite(
    property_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Verifica si una propiedad está en favoritos del usuario.
    
    **Requiere autenticación.**
    
    Útil para el frontend para mostrar el estado del botón
    de favoritos (corazón lleno/vacío).
    
    **Response:**
    ```json
    {
        "is_favorite": true,
        "favorite_id": 5
    }
    ```
    """
    is_fav, fav_id = check_is_favorite(db, current_user.id, property_id)
    return FavoriteCheck(is_favorite=is_fav, favorite_id=fav_id)


# ==========================================
# Toggle Favorite
# ==========================================

@router.post(
    "/toggle/{property_id}",
    response_model=FavoriteCheck,
    summary="Toggle favorito",
)
def toggle_favorite(
    property_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Agrega o quita una propiedad de favoritos.
    
    **Requiere autenticación.**
    
    - Si NO está en favoritos → La agrega
    - Si YA está en favoritos → La quita
    
    Ideal para el botón de corazón en el frontend.
    
    **Response:**
    ```json
    {
        "is_favorite": true,   // Nuevo estado
        "favorite_id": 5       // ID si se agregó, null si se quitó
    }
    ```
    """
    # Verificar que la propiedad existe
    prop = get_property(db, property_id)
    if not prop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Propiedad no encontrada"
        )
    
    # Verificar estado actual
    existing = get_user_favorite(db, current_user.id, property_id)
    
    if existing:
        # Ya es favorito → Quitar
        delete_favorite(db, existing.id)
        return FavoriteCheck(is_favorite=False, favorite_id=None)
    else:
        # No es favorito → Agregar
        favorite_in = FavoriteCreate(property_id=property_id)
        new_fav = create_favorite(db, current_user.id, favorite_in)
        return FavoriteCheck(is_favorite=True, favorite_id=new_fav.id)


# ==========================================
# Update Favorite Notes
# ==========================================

@router.put(
    "/{favorite_id}",
    response_model=FavoriteResponse,
    summary="Actualizar notas",
)
def update_favorite_notes(
    favorite_id: int,
    favorite_in: FavoriteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Actualiza las notas personales de un favorito.
    
    **Requiere autenticación.**
    
    Las notas son privadas y solo visibles por el usuario.
    
    **Request:**
    ```json
    {
        "notes": "Llamar al agente el lunes"
    }
    ```
    """
    fav = get_favorite(db, favorite_id)
    
    if not fav:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorito no encontrado"
        )
    
    # Verificar que el favorito pertenece al usuario
    if fav.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para modificar este favorito"
        )
    
    updated = update_favorite(db, fav, favorite_in)
    return FavoriteResponse.model_validate(updated)


# ==========================================
# Delete Favorite
# ==========================================

@router.delete(
    "/{favorite_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Eliminar de favoritos",
)
def remove_from_favorites(
    favorite_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Elimina una propiedad de favoritos.
    
    **Requiere autenticación.**
    
    Para quitar un favorito usando el property_id en lugar del favorite_id,
    usa el endpoint `POST /favorites/toggle/{property_id}`.
    """
    fav = get_favorite(db, favorite_id)
    
    if not fav:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorito no encontrado"
        )
    
    # Verificar que el favorito pertenece al usuario
    if fav.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permiso para eliminar este favorito"
        )
    
    delete_favorite(db, favorite_id)
    return None


