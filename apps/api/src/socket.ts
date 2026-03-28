import { Server as HttpServer } from 'http'
import { Server as SocketServer } from 'socket.io'
import { env } from './config/environment'
import { verifyAccessToken } from './services/auth/token.service'
import { detectCrisis } from './middleware/grievingSafety'
import { prisma } from './config/database'
import { logger } from './utils/logger'

export function setupSocketServer(httpServer: HttpServer): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  })

  // Auth middleware for Socket.io
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token as string
      if (!token) return next(new Error('Unauthorized'))

      const payload = verifyAccessToken(token)
      socket.data.userId = payload.sub
      socket.data.email = payload.email
      next()
    } catch {
      next(new Error('Unauthorized'))
    }
  })

  io.on('connection', (socket) => {
    logger.debug({ userId: socket.data.userId }, 'Socket connected')

    socket.on('conversation:join', async ({ conversationId }: { conversationId: string }) => {
      const conv = await prisma.conversation.findFirst({
        where: { id: conversationId, userId: socket.data.userId, status: 'active' },
      })
      if (!conv) {
        socket.emit('conversation:error', { code: 'NOT_FOUND', message: 'Conversation not found' })
        return
      }
      socket.join(`conv:${conversationId}`)
      socket.data.conversationId = conversationId
      logger.debug({ conversationId }, 'User joined conversation')
    })

    socket.on('conversation:message', async ({ text }: { text: string }) => {
      const conversationId = socket.data.conversationId
      if (!conversationId) {
        socket.emit('conversation:error', { code: 'NO_CONVERSATION', message: 'Join a conversation first' })
        return
      }

      // Crisis detection — runs before LLM
      if (detectCrisis(text)) {
        socket.emit('conversation:crisis', {
          message: 'We noticed you may be going through a difficult time. Please reach out to a professional.',
          resources: true,
        })
        // Still allow conversation to continue after showing resources
      }

      // Save user message
      const message = await prisma.message.create({
        data: {
          conversationId,
          role: 'user',
          contentType: 'text',
          textContent: text,
        },
      })

      // Emit typing indicator
      socket.emit('conversation:typing')

      // TODO: Wire up LLM service (promptBuilder + contextRetriever + Claude streaming)
      // For now, emit a placeholder response
      socket.emit('conversation:message', {
        role: 'soul',
        text: '[AI response will appear here once LLM service is connected]',
        messageId: message.id,
      })
    })

    socket.on('conversation:leave', () => {
      if (socket.data.conversationId) {
        socket.leave(`conv:${socket.data.conversationId}`)
        socket.data.conversationId = null
      }
    })

    socket.on('disconnect', () => {
      logger.debug({ userId: socket.data.userId }, 'Socket disconnected')
    })
  })

  return io
}
