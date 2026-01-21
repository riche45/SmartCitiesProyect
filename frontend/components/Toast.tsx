'use client'

import { useEffect } from 'react'
import { X, CheckCircle, AlertCircle, Info, TrendingUp } from 'lucide-react'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'info' | 'valuations'
  duration?: number
  onClose: () => void
  actionText?: string
  onAction?: () => void
}

export default function Toast({ 
  message, 
  type = 'info', 
  duration = 5000, 
  onClose,
  actionText,
  onAction 
}: ToastProps) {
  
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration)
      return () => clearTimeout(timer)
    }
  }, [duration, onClose])

  const icons = {
    success: <CheckCircle className="w-6 h-6 text-green-600" />,
    error: <AlertCircle className="w-6 h-6 text-red-600" />,
    info: <Info className="w-6 h-6 text-blue-600" />,
    valuations: <TrendingUp className="w-6 h-6 text-primary" />,
  }

  const colors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
    valuations: 'bg-white border-primary shadow-2xl',
  }

  return (
    <div className="fixed top-20 right-4 z-[9999] animate-slide-in-right">
      <div className={`${colors[type]} border-2 rounded-xl shadow-xl p-4 pr-12 max-w-md relative`}>
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex items-start space-x-3">
          {icons[type]}
          <div className="flex-1">
            <p className={`font-semibold ${type === 'valuations' ? 'text-gray-900 text-base' : 'text-gray-900 font-medium'}`}>
              {message}
            </p>
            {actionText && onAction && (
              <button
                onClick={onAction}
                className={`mt-3 px-4 py-2 rounded-lg font-bold transition-all ${
                  type === 'valuations' 
                    ? 'bg-primary text-black hover:bg-primary/90 shadow-md hover:shadow-lg transform hover:scale-105'
                    : 'text-primary hover:text-primary/80 underline text-sm'
                }`}
              >
                {actionText} →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

