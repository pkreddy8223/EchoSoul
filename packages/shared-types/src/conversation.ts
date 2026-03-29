export type ConversationMode = 'text' | 'voice' | 'mixed'
export type ConversationStatus = 'active' | 'ended' | 'flagged'
export type MessageRole = 'user' | 'soul' | 'system'
export type MessageContentType = 'text' | 'audio'

export interface Conversation {
  id: string
  soulId: string
  userId: string
  mode: ConversationMode
  status: ConversationStatus
  startedAt: string
  endedAt: string | null
  durationSeconds: number | null
  messageCount: number
}

export interface Message {
  id: string
  conversationId: string
  role: MessageRole
  contentType: MessageContentType
  textContent: string | null
  audioDuration: number | null
  createdAt: string
}

// WebSocket event payloads
export interface WsConversationJoin {
  conversationId: string
}

export interface WsConversationMessage {
  text: string
}

export interface WsMessageReceived {
  role: MessageRole
  text: string
  messageId: string
}

export interface WsAudioChunk {
  chunk: ArrayBuffer
}

export interface WsWellbeingCheckIn {
  prompt: string
}

export interface WsSoulStatusUpdate {
  soulId: string
  status: string
}
