'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Image as ImageIcon, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { uploadPropertyImage } from '@/lib/api/services/property-images'

interface ImageUploaderProps {
  propertyId: number
  onUploadComplete?: () => void
  maxImages?: number
  currentImageCount?: number
}

interface UploadingFile {
  file: File
  preview: string
  progress: number
  status: 'uploading' | 'success' | 'error'
  error?: string
}

export default function ImageUploader({
  propertyId,
  onUploadComplete,
  maxImages = 20,
  currentImageCount = 0
}: ImageUploaderProps) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
  const [isDragging, setIsDragging] = useState(false)

  const remainingSlots = maxImages - currentImageCount

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    // Verificar límite
    if (acceptedFiles.length + currentImageCount > maxImages) {
      alert(`Solo puedes subir ${remainingSlots} imágenes más. Máximo ${maxImages} por propiedad.`)
      return
    }

    // Crear previews
    const newFiles: UploadingFile[] = acceptedFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      status: 'uploading' as const
    }))

    setUploadingFiles(prev => [...prev, ...newFiles])

    // Subir cada archivo
    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i]
      const fileIndex = uploadingFiles.length + i

      try {
        // Simular progreso (en producción real, usarías onUploadProgress)
        const progressInterval = setInterval(() => {
          setUploadingFiles(prev => {
            const updated = [...prev]
            if (updated[fileIndex] && updated[fileIndex].progress < 90) {
              updated[fileIndex] = {
                ...updated[fileIndex],
                progress: updated[fileIndex].progress + 10
              }
            }
            return updated
          })
        }, 200)

        // Upload real
        const result = await uploadPropertyImage(propertyId, file, {
          imageType: 'interior',
          order: currentImageCount + i
        })

        clearInterval(progressInterval)

        if (result.data?.success) {
          setUploadingFiles(prev => {
            const updated = [...prev]
            updated[fileIndex] = {
              ...updated[fileIndex],
              progress: 100,
              status: 'success'
            }
            return updated
          })

          // Llamar callback después de un pequeño delay para mostrar el success
          setTimeout(() => {
            onUploadComplete?.()
          }, 500)
        } else {
          throw new Error(result.data?.message || 'Error subiendo imagen')
        }
      } catch (error: any) {
        setUploadingFiles(prev => {
          const updated = [...prev]
          updated[fileIndex] = {
            ...updated[fileIndex],
            status: 'error',
            error: error.message || 'Error subiendo imagen'
          }
          return updated
        })
      }
    }
  }, [propertyId, currentImageCount, maxImages, onUploadComplete, uploadingFiles.length, remainingSlots])

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject
  } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
    disabled: remainingSlots <= 0,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false)
  })

  const removeFile = (index: number) => {
    setUploadingFiles(prev => {
      const updated = [...prev]
      URL.revokeObjectURL(updated[index].preview)
      updated.splice(index, 1)
      return updated
    })
  }

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer
          ${isDragActive && !isDragReject ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary/50'}
          ${isDragReject ? 'border-red-500 bg-red-50' : ''}
          ${remainingSlots <= 0 ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="text-center">
          <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragActive ? 'text-primary animate-bounce' : 'text-gray-400'}`} />
          
          {remainingSlots <= 0 ? (
            <>
              <p className="text-gray-600 font-medium mb-2">
                Límite de imágenes alcanzado
              </p>
              <p className="text-sm text-gray-500">
                Máximo {maxImages} imágenes por propiedad
              </p>
            </>
          ) : isDragActive ? (
            <p className="text-primary font-medium text-lg">
              {isDragReject ? '❌ Archivo no válido' : '📸 Suelta las imágenes aquí...'}
            </p>
          ) : (
            <>
              <p className="text-gray-700 font-medium mb-2">
                Arrastra imágenes aquí o haz click para seleccionar
              </p>
              <p className="text-sm text-gray-500 mb-1">
                Puedes subir {remainingSlots} imagen{remainingSlots !== 1 ? 'es' : ''} más
              </p>
              <p className="text-xs text-gray-400">
                JPG, PNG, WebP o GIF • Máximo 10MB por imagen
              </p>
            </>
          )}
        </div>
      </div>

      {/* Lista de archivos subiendo */}
      <AnimatePresence>
        {uploadingFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {uploadingFiles.map((file, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white border border-gray-200 rounded-lg p-3"
              >
                <div className="flex items-center gap-3">
                  {/* Preview */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {file.preview ? (
                      <img
                        src={file.preview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-full h-full p-4 text-gray-400" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>

                    {/* Progress bar */}
                    {file.status === 'uploading' && (
                      <div className="mt-2">
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-primary"
                            initial={{ width: 0 }}
                            animate={{ width: `${file.progress}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{file.progress}%</p>
                      </div>
                    )}

                    {/* Error message */}
                    {file.status === 'error' && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {file.error}
                      </p>
                    )}
                  </div>

                  {/* Status icon */}
                  <div className="flex-shrink-0">
                    {file.status === 'uploading' && (
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    )}
                    {file.status === 'success' && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    {file.status === 'error' && (
                      <button
                        onClick={() => removeFile(index)}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="w-5 h-5 text-red-500" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

