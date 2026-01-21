"""
Cloudinary Configuration

Configuración para subir y gestionar imágenes en Cloudinary.
"""

import cloudinary
import cloudinary.uploader
import cloudinary.api
from typing import Optional, Dict, Any
from fastapi import UploadFile
import os
from dotenv import load_dotenv

load_dotenv()

# Configurar Cloudinary
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)


class CloudinaryService:
    """Servicio para interactuar con Cloudinary"""
    
    @staticmethod
    def upload_image(
        file: UploadFile,
        folder: str = "viennify/properties",
        property_id: Optional[int] = None,
        transformation: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Subir una imagen a Cloudinary.
        
        Args:
            file: Archivo a subir
            folder: Carpeta de destino en Cloudinary
            property_id: ID de la propiedad (para nombre único)
            transformation: Transformaciones a aplicar
            
        Returns:
            Dict con información de la imagen subida
        """
        try:
            # Configurar opciones de upload
            upload_options = {
                "folder": folder,
                "resource_type": "auto",
                "quality": "auto:good",
                "fetch_format": "auto",
                "use_filename": True,
                "unique_filename": True,
                "overwrite": False,
            }
            
            # Agregar transformaciones si existen
            if transformation:
                upload_options["transformation"] = transformation
            
            # Agregar public_id personalizado si hay property_id
            if property_id:
                upload_options["public_id"] = f"property_{property_id}_{file.filename}"
            
            # Subir archivo
            result = cloudinary.uploader.upload(
                file.file,
                **upload_options
            )
            
            return {
                "success": True,
                "url": result.get("secure_url"),
                "public_id": result.get("public_id"),
                "width": result.get("width"),
                "height": result.get("height"),
                "format": result.get("format"),
                "file_size": result.get("bytes"),
                "resource_type": result.get("resource_type"),
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    @staticmethod
    def delete_image(public_id: str) -> Dict[str, Any]:
        """
        Eliminar una imagen de Cloudinary.
        
        Args:
            public_id: ID público de la imagen en Cloudinary
            
        Returns:
            Dict con resultado de la eliminación
        """
        try:
            result = cloudinary.uploader.destroy(public_id)
            return {
                "success": result.get("result") == "ok",
                "message": f"Imagen {public_id} eliminada correctamente"
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    @staticmethod
    def get_image_url(
        public_id: str,
        transformation: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Obtener URL de una imagen con transformaciones opcionales.
        
        Args:
            public_id: ID público de la imagen
            transformation: Transformaciones a aplicar (resize, crop, etc.)
            
        Returns:
            URL de la imagen transformada
        """
        if transformation:
            return cloudinary.CloudinaryImage(public_id).build_url(**transformation)
        return cloudinary.CloudinaryImage(public_id).build_url()
    
    @staticmethod
    def get_thumbnail_url(public_id: str, width: int = 300, height: int = 200) -> str:
        """
        Obtener URL de thumbnail optimizado.
        
        Args:
            public_id: ID público de la imagen
            width: Ancho del thumbnail
            height: Alto del thumbnail
            
        Returns:
            URL del thumbnail
        """
        return cloudinary.CloudinaryImage(public_id).build_url(
            width=width,
            height=height,
            crop="fill",
            quality="auto:good",
            fetch_format="auto"
        )
    
    @staticmethod
    def generate_responsive_urls(
        public_id: str,
        widths: list[int] = [320, 640, 960, 1280, 1920]
    ) -> Dict[str, str]:
        """
        Generar URLs responsive para diferentes tamaños de pantalla.
        
        Args:
            public_id: ID público de la imagen
            widths: Lista de anchos para generar
            
        Returns:
            Dict con URLs para cada ancho
        """
        urls = {}
        for width in widths:
            urls[f"w{width}"] = cloudinary.CloudinaryImage(public_id).build_url(
                width=width,
                crop="scale",
                quality="auto:good",
                fetch_format="auto"
            )
        return urls


# Instancia global del servicio
cloudinary_service = CloudinaryService()

