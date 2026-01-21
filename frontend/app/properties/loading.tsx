export default function Loading() {
  return (
    <div className="w-full py-8 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-sm text-gray-500">Cargando propiedades...</p>
      </div>
    </div>
  )
}



