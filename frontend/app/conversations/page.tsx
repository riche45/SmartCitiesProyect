'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { MessageSquare, Shield, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import type { ConversationResponse } from '@/lib/api'
import {
  getMyConversations,
  getAgentConversations,
} from '@/lib/api'

export default function ConversationsPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const [view, setView] = useState<'user' | 'agent'>('user')

  // Initialize view based on user role immediately when component mounts
  useEffect(() => {
    if (user && (user.role === 'agent' || user.role === 'admin')) {
      setView('agent')
    }
  }, []) // Run only on mount
  const [conversations, setConversations] = useState<ConversationResponse[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isAgent = useMemo(() => user?.role === 'agent' || user?.role === 'admin', [user])

  // Debug logs
  useEffect(() => {
    console.log('Conversations Debug:', {
      user: user?.email,
      role: user?.role,
      isAgent,
      view,
      isAuthenticated,
      authLoading,
      conversationsCount: conversations.length
    })
  }, [user, isAgent, view, isAuthenticated, authLoading, conversations])

  // Force reload conversations when user changes
  useEffect(() => {
    if (user && isAuthenticated && !authLoading) {
      console.log('User authenticated, forcing conversation reload...')
      // Small delay to ensure token is set
      setTimeout(() => {
        const loadConversations = async () => {
          setLoading(true)
          setError(null)
          try {
            const fn = isAgent ? getAgentConversations : getMyConversations
            const result = await fn(1, 20)
            if (result.error) {
              setError(result.error.detail)
              setConversations([])
            } else if (result.data) {
              setConversations(result.data.items)
              setTotal(result.data.total)
              setTotalPages(result.data.total_pages)
            }
          } catch (err) {
            console.error('Error loading conversations:', err)
            setError('Error al cargar conversaciones')
            setConversations([])
          } finally {
            setLoading(false)
          }
        }
        loadConversations()
      }, 100)
    }
  }, [user, isAuthenticated, authLoading, isAgent])

  // Redirección si no está autenticado
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/conversations')
    }
  }, [authLoading, isAuthenticated, router])

  // Ajustar vista inicial según rol
  useEffect(() => {
    if (isAgent) {
      setView('agent')
    } else {
      setView('user')
    }
  }, [isAgent])

  // Cargar conversaciones
  useEffect(() => {
    if (!isAuthenticated) return

    const load = async () => {
      setLoading(true)
      setError(null)
      const fn = view === 'agent' ? getAgentConversations : getMyConversations
      const result = await fn(page, 20)

      if (result.error) {
        setError(result.error.detail)
        setConversations([])
        setTotalPages(1)
      } else if (result.data) {
        setConversations(result.data.items)
        setTotalPages(result.data.total_pages)
      }
      setLoading(false)
    }

    load()
  }, [isAuthenticated, page, view])

  if (authLoading || (isAuthenticated && loading && conversations.length === 0)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Cargando conversaciones...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <MessageSquare className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Conversaciones</h1>
              <p className="text-gray-600">
                {view === 'agent' ? 'Mensajes con potenciales clientes' : 'Tus conversaciones con agentes'}
              </p>
            </div>
          </div>

          {isAgent && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1">
              <div className="flex space-x-1">
                <button
                  onClick={() => {
                    setPage(1)
                    setView('user')
                  }}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    view === 'user'
                      ? 'bg-primary text-black'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  Como cliente
                </button>
                <button
                  onClick={() => {
                    setPage(1)
                    setView('agent')
                  }}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 ${
                    view === 'agent'
                      ? 'bg-primary text-black'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>Como agente</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 text-red-800">
            {error}
          </div>
        )}

        {/* Lista */}
        {conversations.length === 0 ? (
          <div className="bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Sin conversaciones aún</h2>
            <p className="text-gray-600 mb-4">
              {view === 'agent'
                ? 'Cuando los usuarios te escriban, verás sus mensajes aquí.'
                : 'Contacta una propiedad para iniciar una conversación con el agente.'}
            </p>
            <button
              onClick={() => router.push('/properties')}
              className="inline-flex items-center px-4 py-2 bg-primary text-black font-medium rounded-lg hover:bg-primary/90 transition-colors"
            >
              Explorar propiedades
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conv) => {
              const unread =
                view === 'agent' ? conv.unread_count_agent : conv.unread_count_user
              return (
                <button
                  key={conv.id}
                  onClick={() => router.push(`/conversations/${conv.id}`)}
                  className="w-full text-left bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm text-gray-500">Propiedad #{conv.property_id}</p>
                        {conv.status !== 'open' && (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700">
                            {conv.status}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mt-1">{conv.subject}</h3>
                      <p className="text-sm text-gray-600 mt-1 line-clamp-1">
                        {conv.last_message_preview || 'Sin mensajes aún'}
                      </p>
                    </div>
                    <div className="text-right min-w-[96px]">
                      {conv.last_message_at && (
                        <p className="text-xs text-gray-500">
                          {new Date(conv.last_message_at).toLocaleString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                            day: '2-digit',
                            month: 'short',
                          })}
                        </p>
                      )}
                      {unread > 0 && (
                        <span className="inline-flex items-center justify-center mt-2 px-2 py-1 text-xs font-semibold bg-primary text-black rounded-full">
                          {unread} nuevo{unread > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center space-x-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span className="px-4 py-2 bg-white border border-gray-300 rounded-lg">
              Página {page} de {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  )
}


