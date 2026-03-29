import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSoulStore } from '../../store/soulStore'
import { useConversationStore } from '../../store/conversationStore'
import { getSocket, connectSocket, disconnectSocket } from '../../services/socket'
import type { Message } from '@echosoul/shared-types'

export default function ConversationPage() {
  const { soulId } = useParams<{ soulId: string }>()
  const { fetchSoul, activeSoul } = useSoulStore()
  const { startConversation, activeConversation, messages, addMessage, loadMessages } = useConversationStore()
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (soulId) fetchSoul(soulId)
  }, [soulId, fetchSoul])

  useEffect(() => {
    let conversationId: string

    const init = async () => {
      if (!soulId) return
      const conv = await startConversation(soulId)
      conversationId = conv.id
      await loadMessages(conv.id)

      connectSocket()
      const socket = getSocket()

      socket.emit('conversation:join', { conversationId: conv.id })

      socket.on('conversation:message', (data: { role: string; text: string; messageId: string }) => {
        setIsTyping(false)
        addMessage({
          id: data.messageId,
          conversationId: conv.id,
          role: data.role as Message['role'],
          contentType: 'text',
          textContent: data.text,
          audioDuration: null,
          createdAt: new Date().toISOString(),
        })
      })

      socket.on('conversation:typing', () => setIsTyping(true))
    }

    init()

    return () => {
      disconnectSocket()
    }
  }, [soulId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const sendMessage = () => {
    if (!input.trim()) return
    const socket = getSocket()
    socket.emit('conversation:message', { text: input })
    addMessage({
      id: `local-${Date.now()}`,
      conversationId: activeConversation?.id ?? '',
      role: 'user',
      contentType: 'text',
      textContent: input,
      audioDuration: null,
      createdAt: new Date().toISOString(),
    })
    setInput('')
  }

  return (
    <div className="h-screen flex flex-col">
      {/* AI Disclosure Banner — always visible */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-700">
        <strong>This is an AI simulation</strong> — not a real person. EchoSoul uses artificial intelligence
        to create responses based on uploaded memories.{' '}
        <Link to="/app/wellbeing" className="underline">Grief resources →</Link>
      </div>

      {/* Header */}
      <div className="bg-white border-b border-warmGray-200 px-6 py-4 flex items-center gap-4">
        <Link to="/app" className="text-warmGray-400 hover:text-warmGray-600">←</Link>
        <div className="w-10 h-10 rounded-full bg-soul-100 flex items-center justify-center text-soul-600 font-medium">
          {activeSoul?.displayName?.charAt(0) ?? '?'}
        </div>
        <div>
          <p className="font-medium text-warmGray-900">{activeSoul?.displayName ?? 'Soul'}</p>
          <p className="text-xs text-warmGray-400 capitalize">{activeSoul?.relationship}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-soul-600 text-white rounded-br-sm'
                  : 'bg-white border border-warmGray-200 text-warmGray-800 rounded-bl-sm shadow-sm'
              }`}
            >
              {msg.textContent}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-warmGray-200 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-warmGray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-warmGray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-warmGray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-warmGray-200 px-4 py-4">
        <div className="flex gap-3 max-w-4xl mx-auto">
          <input
            type="text"
            className="input-field flex-1"
            placeholder={`Message ${activeSoul?.displayName ?? 'soul'}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim()}
            className="btn-primary px-6"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
