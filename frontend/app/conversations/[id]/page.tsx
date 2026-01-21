'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Loader2, Send, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import type { ConversationResponse, MessageResponse } from '@/lib/api'
import {
  getConversationById,
  getMessagesByConversation,
  markConversationMessagesAsRead,
  sendMessage,
} from '@/lib/api'

export default function ConversationDetailPage() {
  const router = useRouter()
  const params = useParams()
  const conversationId = Number(params.id)
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()

  const [conversation, setConversation] = useState<ConversationResponse | null>(null)
  const [messages, setMessages] = useState<MessageResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const isAgent = useMemo(() => user?.role === 'agent' || user?.role === 'admin', [user])

  // Redirección si no está autenticado
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/login?redirect=/conversations/${conversationId}`)
    }
  }, [authLoading, isAuthenticated, router, conversationId])

  // Cargar datos
  useEffect(() => {
    if (!isAuthenticated || Number.isNaN(conversationId)) return

    const load = async () => {
      setLoading(true)
      setError(null)

      const [convResult, messagesResult] = await Promise.all([
        getConversationById(conversationId),
        getMessagesByConversation(conversationId, page, 50),
      ])

      if (convResult.error) {
        setError(convResult.error.detail)
        setLoading(false)
        return
      }

      if (messagesResult.error) {
        setError(messagesResult.error.detail)
        setLoading(false)
        return
      }

      if (convResult.data) setConversation(convResult.data)
      if (messagesResult.data) {
        setMessages(messagesResult.data.items)
        setTotal(messagesResult.data.total)
      }

      // Marcar como leída la conversación al abrir
      await markConversationMessagesAsRead(conversationId)

      setLoading(false)
    }

    load()
  }, [isAuthenticated, conversationId, page])

  // Scroll al final cuando cambien los mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Polling simple para refrescar mensajes
  useEffect(() => {
    if (!isAuthenticated) return
    const interval = setInterval(async () => {
      const result = await getMessagesByConversation(conversationId, 1, 50)
      if (result.data) {
        setMessages(result.data.items)
        setTotal(result.data.total)
      }
    }, 15000)

    return () => clearInterval(interval)
  }, [isAuthenticated, conversationId])

  const handleSend = async () => {
    if (!input.trim() || sending) return
    setSending(true)
    const payload = {
      conversation_id: conversationId,
      content: input.trim(),
      message_type: 'text' as const,
    }

    const result = await sendMessage(payload)
    if (result.error) {
      setError(result.error.detail)
    } else if (result.data) {
      setMessages((prev) => [...prev, result.data])
      setInput('')
    }
    setSending(false)
  }

  if (authLoading || (isAuthenticated && loading && !conversation)) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Cargando conversación...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 max-w-md text-center">
          <p className="text-red-600 font-semibold mb-2">No se pudo cargar la conversación</p>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/conversations')}
            className="px-4 py-2 bg-primary text-black rounded-lg font-medium hover:bg-primary/90"
          >
            Volver a conversaciones
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button
          onClick={() => router.push('/conversations')}
          className="mb-4 inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Volver
        </button>

        {conversation && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="border-b border-gray-200 px-6 py-4 flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500">Propiedad #{conversation.property_id}</p>
                <h1 className="text-xl font-semibold text-gray-900">{conversation.subject}</h1>
                {conversation.last_message_preview && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                    {conversation.last_message_preview}
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">
                  {conversation.status === 'open' ? 'Abierta' : conversation.status}
                </p>
                <p className="text-xs text-gray-500">
                  Total mensajes: {total}
                </p>
              </div>
            </div>

            {/* Mensajes */}
            <div className="h-[65vh] overflow-y-auto px-4 sm:px-6 py-6 space-y-4 bg-gray-50">
              {messages.map((msg) => {
                const isMine = msg.sender_id === user?.id
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 shadow ${
                        isMine
                          ? 'bg-primary text-black'
                          : 'bg-white text-gray-900 border border-gray-200'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-gray-700 opacity-80">
                        <span>
                          {new Date(msg.created_at).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {msg.is_read && <span>Leído</span>}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Composer */}
            <div className="border-t border-gray-200 px-4 sm:px-6 py-4 bg-white">
              <div className="flex items-end space-x-3">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  rows={2}
                  placeholder="Escribe tu mensaje..."
                  className="flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
                <button
                  onClick={handleSend}
                  disabled={sending || !input.trim()}
                  className="h-10 px-4 inline-flex items-center justify-center bg-primary text-black font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-60"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Enviar
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


