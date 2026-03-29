import { create } from 'zustand'
import type { Conversation, Message } from '@echosoul/shared-types'
import api from '../services/api'

interface ConversationState {
  conversations: Conversation[]
  activeConversation: Conversation | null
  messages: Message[]
  isConnected: boolean
  startConversation: (soulId: string, mode?: string) => Promise<Conversation>
  loadMessages: (conversationId: string) => Promise<void>
  addMessage: (message: Message) => void
  setConnected: (connected: boolean) => void
  endConversation: (conversationId: string) => Promise<void>
}

export const useConversationStore = create<ConversationState>((set) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  isConnected: false,

  startConversation: async (soulId, mode = 'text') => {
    const { data } = await api.post('/conversations', { soulId, mode })
    set({ activeConversation: data.conversation, messages: [] })
    return data.conversation
  },

  loadMessages: async (conversationId) => {
    const { data } = await api.get(`/conversations/${conversationId}/messages`)
    set({ messages: data.messages })
  },

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  setConnected: (connected) => set({ isConnected: connected }),

  endConversation: async (conversationId) => {
    await api.patch(`/conversations/${conversationId}`)
    set({ activeConversation: null, messages: [] })
  },
}))
