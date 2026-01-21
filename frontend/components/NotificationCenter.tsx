'use client'

import { useState, useEffect } from 'react'
import { Bell, MessageSquare, X, Check } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

interface Notification {
  id: string
  type: 'message' | 'system'
  title: string
  message: string
  timestamp: Date
  read: boolean
  actionUrl?: string
}

interface ToastNotification {
  id: string
  title: string
  message: string
  type: 'visit' | 'message' | 'system'
}

interface NotificationCenterProps {
  className?: string
}

export default function NotificationCenter({ className = '' }: NotificationCenterProps) {
  const { user, isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [toast, setToast] = useState<ToastNotification | null>(null)

  const isAgent = user?.role === 'agent' || user?.role === 'admin'

  // Solicitar permiso de notificaciones para agentes
  useEffect(() => {
    if (isAuthenticated && isAgent && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [isAuthenticated, isAgent])

  // Cargar notificaciones reales
  useEffect(() => {
    if (!isAuthenticated || !user) return

    const loadNotifications = async () => {
      try {
        // Obtener conversaciones según el rol del usuario
        const isAgent = user.role === 'agent' || user.role === 'admin'
        const endpoint = isAgent ? '/api/v1/conversations/agent' : '/api/v1/conversations/my'

        const conversationsResponse = await fetch(`${endpoint}?page=1&page_size=10`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('viennify_access_token')}`
          }
        })

        if (conversationsResponse.ok) {
          const conversationsData = await conversationsResponse.json()

          // Crear notificaciones basadas en conversaciones
          const messageNotifications: Notification[] = []
          const visitNotifications: Notification[] = []

          conversationsData.items?.forEach((conv: any) => {
            const unreadCount = isAgent ? conv.unread_count_agent : conv.unread_count_user

            // Detectar solicitudes de visita
            if (conv.subject && conv.subject.includes('Solicitud de visita')) {
              visitNotifications.push({
                id: `visit-${conv.id}`,
                type: 'message',
                title: isAgent ? 'Nueva solicitud de visita' : 'Solicitud de visita enviada',
                message: isAgent
                  ? `Alguien quiere visitar: ${conv.subject.replace('Solicitud de visita - ', '')}`
                  : `Tu solicitud de visita para ${conv.subject.replace('Solicitud de visita - ', '')} ha sido enviada`,
                timestamp: new Date(conv.last_message_at || conv.created_at),
                read: unreadCount === 0,
                actionUrl: `/conversations/${conv.id}`
              })
            }
            // Mensajes normales no leídos
            else if (unreadCount > 0) {
              messageNotifications.push({
                id: `conv-${conv.id}`,
                type: 'message',
                title: 'Nuevo mensaje',
                message: `Tienes ${unreadCount} mensaje(s) nuevo(s) en: ${conv.subject}`,
                timestamp: new Date(conv.last_message_at || conv.created_at),
                read: false,
                actionUrl: `/conversations/${conv.id}`
              })
            }
          })

          // Notificación de bienvenida para nuevos usuarios
          const welcomeNotification: Notification = {
            id: 'welcome',
            type: 'system',
            title: 'Bienvenido a Viennify',
            message: 'Tu cuenta ha sido configurada correctamente. ¡Explora propiedades y conecta con agentes!',
            timestamp: new Date(user.created_at || Date.now()),
            read: localStorage.getItem('viennify_welcome_read') === 'true'
          }

          // Combinar todas las notificaciones (visitas primero, luego mensajes, luego bienvenida)
          setNotifications([...visitNotifications, ...messageNotifications, welcomeNotification])
        }
      } catch (error) {
        console.error('Error loading notifications:', error)
        // Fallback a notificaciones básicas
        setNotifications([{
          id: 'fallback',
          type: 'system',
          title: 'Sistema de notificaciones',
          message: 'Las notificaciones están activas',
          timestamp: new Date(),
          read: true
        }])
      }
    }

    loadNotifications()

    // Verificar cada 30 segundos si hay nuevos mensajes
    const interval = setInterval(loadNotifications, 30000)

    return () => clearInterval(interval)
  }, [isAuthenticated, user])

  // Calcular conteo de no leídos y mostrar toast para nuevas solicitudes
  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length
    const previousUnread = unreadCount

    setUnreadCount(unread)

    // Actualizar el título del documento si hay notificaciones no leídas
    if (unread > 0) {
      document.title = `(${unread}) Viennify`
    } else {
      document.title = 'Viennify'
    }

    // Mostrar toast para nuevas solicitudes de visita (solo para agentes)
    if (isAgent && unread > previousUnread) {
      const newVisitRequests = notifications.filter(n =>
        !n.read && n.id.startsWith('visit-') && n.type === 'message'
      )

      if (newVisitRequests.length > 0) {
        // Mostrar notificación del navegador si está permitido
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Nueva solicitud de visita', {
            body: newVisitRequests[0].message,
            icon: '/logo/favicon.ico'
          })
        }

        // Mostrar toast en la aplicación
        setToast({
          id: newVisitRequests[0].id,
          title: 'Nueva solicitud de visita',
          message: newVisitRequests[0].message,
          type: 'visit'
        })

        // Ocultar toast automáticamente después de 5 segundos
        setTimeout(() => setToast(null), 5000)

        console.log('🎯 Nueva solicitud de visita:', newVisitRequests[0].message)
      }
    }
  }, [notifications, unreadCount, isAgent])

  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      )
    )

    // Persistir que la notificación de bienvenida fue leída
    if (notificationId === 'welcome') {
      localStorage.setItem('viennify_welcome_read', 'true')
    }
  }

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    )
  }

  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
  }

  // Función de prueba para simular nueva solicitud de visita (solo para desarrollo)
  const testNewVisitRequest = () => {
    if (!isAgent) return

    const testNotification: Notification = {
      id: `test-visit-${Date.now()}`,
      type: 'message',
      title: 'Nueva solicitud de visita',
      message: 'Alguien quiere visitar: Apartamento moderno en el centro',
      timestamp: new Date(),
      read: false,
      actionUrl: '/conversations'
    }

    setNotifications(prev => [testNotification, ...prev])

    // Mostrar toast
    setToast({
      id: testNotification.id,
      title: testNotification.title,
      message: testNotification.message,
      type: 'visit'
    })

    setTimeout(() => setToast(null), 5000)
  }

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - timestamp.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return 'Ahora mismo'
    if (diffMins < 60) return `Hace ${diffMins} min`
    if (diffHours < 24) return `Hace ${diffHours} h`
    return `Hace ${diffDays} días`
  }

  if (!isAuthenticated) return null

  return (
    <div className={`relative ${className}`}>
      {/* Botón de notificaciones */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-700 hover:text-primary transition-colors"
        aria-label="Notificaciones"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Panel de notificaciones */}
      {isOpen && (
        <>
          {/* Overlay para cerrar */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border z-50 max-h-96 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-gray-900">Notificaciones</h3>
              <div className="flex items-center gap-2">
                {process.env.NODE_ENV === 'development' && isAgent && (
                  <button
                    onClick={testNewVisitRequest}
                    className="text-xs text-blue-500 hover:text-blue-700 font-medium"
                    title="Probar nueva solicitud de visita"
                  >
                    🧪 Test
                  </button>
                )}
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-primary hover:text-primary/80 font-medium"
                  >
                    Marcar todas como leídas
                  </button>
                )}
              </div>
            </div>

            {/* Lista de notificaciones */}
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p>No hay notificaciones</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-4 border-b last:border-b-0 hover:bg-gray-50 transition-colors ${
                      !notification.read ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {notification.type === 'message' ? (
                            <MessageSquare className="w-4 h-4 text-blue-500" />
                          ) : (
                            <Bell className="w-4 h-4 text-green-500" />
                          )}
                          <h4 className="font-medium text-sm text-gray-900 truncate">
                            {notification.title}
                          </h4>
                        </div>
                        <p className="text-sm text-gray-600 mb-1 line-clamp-2">
                          {notification.message}
                        </p>
                        <span className="text-xs text-gray-500">
                          {formatTimeAgo(notification.timestamp)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 ml-2">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="p-1 text-blue-500 hover:bg-blue-100 rounded"
                            title="Marcar como leída"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                          title="Eliminar notificación"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Acción si hay URL */}
                    {notification.actionUrl && (
                      <button
                        onClick={() => {
                          markAsRead(notification.id)
                          setIsOpen(false)
                          window.location.href = notification.actionUrl!
                        }}
                        className="mt-2 text-xs text-primary hover:text-primary/80 font-medium"
                      >
                        Ver conversación →
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm">
          <div className={`bg-white border-l-4 ${
            toast.type === 'visit' ? 'border-l-green-500' :
            toast.type === 'message' ? 'border-l-blue-500' : 'border-l-gray-500'
          } shadow-lg rounded-lg p-4`}>
            <div className="flex items-start">
              <div className="flex-shrink-0">
                {toast.type === 'visit' ? (
                  <MessageSquare className="h-6 w-6 text-green-500" />
                ) : (
                  <Bell className="h-6 w-6 text-blue-500" />
                )}
              </div>
              <div className="ml-3 w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">{toast.title}</p>
                <p className="mt-1 text-sm text-gray-600">{toast.message}</p>
              </div>
              <div className="ml-4 flex-shrink-0 flex">
                <button
                  onClick={() => setToast(null)}
                  className="bg-white rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
