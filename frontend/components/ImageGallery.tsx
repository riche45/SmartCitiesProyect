'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Star, Trash2, Image as ImageIcon, ZoomIn, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Lightbox from 'yet-another-react-lightbox'
import 'yet-another-react-lightbox/styles.css'
import {
  setMainImage,
  deletePropertyImage
} from '@/lib/api/services/property-images'
import { PropertyImage } from '@/lib/api'

interface ImageGalleryProps {
  images: PropertyImage[]
  onUpdate: () => void
  editable?: boolean
}

export default function ImageGallery({
  images,
  onUpdate,
  editable = false
}: ImageGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState(-1)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [settingMainId, setSettingMainId] = useState<number | null>(null)

  const sortedImages = [...images].sort((a, b) => a.order - b.order)


  const handleSetMain = async (imageId: number) => {
    if (!editable) return
    
    setSettingMainId(imageId)
    try {
      const result = await setMainImage(imageId)
      if (result.data) {
        onUpdate()
      }
    } catch (error) {
      console.error('Error setting main image:', error)
      alert('Error al marcar como imagen principal')
    } finally {
      setSettingMainId(null)
    }
  }

  const handleDelete = async (imageId: number) => {
    if (!editable) return
    
    if (!confirm('¿Estás seguro de eliminar esta imagen? Esta acción no se puede deshacer.')) {
      return
    }

    setDeletingId(imageId)
    try {
      const result = await deletePropertyImage(imageId)
      if (result.data?.success) {
        onUpdate()
      }
    } catch (error) {
      console.error('Error deleting image:', error)
      alert('Error al eliminar la imagen')
    } finally {
      setDeletingId(null)
    }
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
        <ImageIcon className="w-16 h-16 mx-auto text-gray-400 mb-3" />
        <p className="text-gray-600 font-medium">No hay imágenes</p>
        <p className="text-sm text-gray-500 mt-1">
          {editable ? 'Sube imágenes para mostrar esta propiedad' : 'Esta propiedad no tiene imágenes disponibles'}
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <AnimatePresence>
          {sortedImages.map((image, index) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="relative aspect-square group"
              >
              {/* Image */}
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={image.url}
                  alt={image.caption || `Imagen ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform group-hover:scale-110"
                />

                {/* Main badge */}
                {image.is_main && (
                  <div className="absolute top-2 left-2 bg-primary text-black text-xs font-bold px-2 py-1 rounded-md shadow-lg flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" />
                    Principal
                  </div>
                )}

                {/* Type badge */}
                <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md">
                  {image.image_type === 'exterior' && '🏠 Exterior'}
                  {image.image_type === 'interior' && '🛋️ Interior'}
                  {image.image_type === 'floorplan' && '📐 Plano'}
                  {image.image_type === 'amenity' && '✨ Amenidad'}
                  {image.image_type === 'other' && '📷 Otra'}
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors">
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Zoom button */}
                    <button
                      onClick={() => setLightboxIndex(index)}
                      className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors mr-2"
                      title="Ver en grande"
                    >
                      <ZoomIn className="w-5 h-5 text-gray-700" />
                    </button>

                    {/* Actions for editable mode */}
                    {editable && (
                      <>
                        {/* Set main button */}
                        {!image.is_main && (
                          <button
                            onClick={() => handleSetMain(image.id)}
                            disabled={settingMainId === image.id}
                            className="p-2 bg-primary rounded-full hover:bg-primary/90 transition-colors mr-2 disabled:opacity-50"
                            title="Marcar como principal"
                          >
                            {settingMainId === image.id ? (
                              <Loader2 className="w-5 h-5 text-black animate-spin" />
                            ) : (
                              <Star className="w-5 h-5 text-black" />
                            )}
                          </button>
                        )}

                        {/* Delete button */}
                        <button
                          onClick={() => handleDelete(image.id)}
                          disabled={deletingId === image.id}
                          className="p-2 bg-red-500 rounded-full hover:bg-red-600 transition-colors disabled:opacity-50"
                          title="Eliminar"
                        >
                          {deletingId === image.id ? (
                            <Loader2 className="w-5 h-5 text-white animate-spin" />
                          ) : (
                            <Trash2 className="w-5 h-5 text-white" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Caption */}
              {image.caption && (
                <p className="mt-2 text-sm text-gray-600 truncate">
                  {image.caption}
                </p>
              )}

              {/* Order number (only in editable mode) */}
              {editable && (
                <div className="absolute bottom-2 left-2 bg-white/90 text-gray-700 text-xs font-medium px-2 py-0.5 rounded">
                  #{image.order + 1}
                </div>
              )}
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={sortedImages.map(img => ({
          src: img.url,
          alt: img.caption || '',
          title: img.caption
        }))}
      />
    </>
  )
}

