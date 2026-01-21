'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Image as ImageIcon, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import ImageUploader from '@/components/ImageUploader'
import ImageGallery from '@/components/ImageGallery'
import { getPropertyImages } from '@/lib/api/services/property-images'
import { PropertyImage } from '@/lib/api'
import { getProperty } from '@/lib/api'

export default function PropertyImagesPage() {
  const router = useRouter()
  const params = useParams()
  const { user, isAuthenticated, authLoading } = useAuth()
  
  const propertyId = parseInt(params.id as string)

  const [images, setImages] = useState<PropertyImage[]>([])
  const [propertyTitle, setPropertyTitle] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Proteger ruta - solo agentes/admins
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || (user?.role !== 'agent' && user?.role !== 'admin'))) {
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, user, router])

  // Cargar imágenes y datos de propiedad
  const loadData = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Cargar propiedad para verificar ownership y obtener título
      const propResult = await getProperty(propertyId)
      if (propResult.error || !propResult.data) {
        throw new Error('Propiedad no encontrada')
      }

      // Verificar que el usuario sea el dueño (o admin)
      if (propResult.data.owner_id !== user?.id && user?.role !== 'admin') {
        throw new Error('No tienes permiso para editar esta propiedad')
      }

      setPropertyTitle(propResult.data.title)

      // Cargar imágenes
      const imagesResult = await getPropertyImages(propertyId)

      if (imagesResult.data) {
        setImages(imagesResult.data.items)
      }
    } catch (err: any) {
      console.error('Error loading data:', err)
      setError(err.message || 'Error al cargar datos')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated && user && propertyId) {
      loadData()
    }
  }, [isAuthenticated, user, propertyId])

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando imágenes...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-4">
            <p className="text-red-800 font-medium mb-2">Error</p>
            <p className="text-red-600">{error}</p>
          </div>
          <Link
            href="/agent/properties"
            className="text-primary hover:underline"
          >
            ← Volver a mis propiedades
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href={`/agent/properties`}
            className="inline-flex items-center text-primary hover:text-primary/80 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a mis propiedades
          </Link>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Gestión de Imágenes
              </h1>
              <p className="text-gray-600">
                {propertyTitle}
              </p>
            </div>

            <div className="text-right">
              <div className="text-sm text-gray-500">
                {images.length} / 20 imágenes
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div
                  className="bg-primary h-2 rounded-full transition-all"
                  style={{ width: `${(images.length / 20) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <ImageIcon className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-gray-900">
              Subir Imágenes
            </h2>
          </div>

          <ImageUploader
            propertyId={propertyId}
            onUploadComplete={loadData}
            maxImages={20}
            currentImageCount={images.length}
          />

          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              💡 <strong>Consejos:</strong> Sube imágenes de alta calidad que muestren tu propiedad desde diferentes ángulos.
              La primera imagen marcada como "Principal" será la que aparezca en los listados.
            </p>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Imágenes Actuales ({images.length})
          </h2>

          <ImageGallery
            images={images}
            onUpdate={loadData}
            editable={true}
          />

          {images.length > 0 && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>Gestión de imágenes:</strong>
              </p>
              <ul className="text-sm text-gray-600 mt-2 space-y-1 list-disc list-inside">
                <li>Haz clic en el icono de lupa para ver la imagen en tamaño completo</li>
                <li>Usa el icono de estrella para marcar una imagen como principal</li>
                <li>Usa el icono de papelera para eliminar imágenes</li>
                <li>El orden se mantiene automáticamente según el momento de subida</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

