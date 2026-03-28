import { prisma } from '../../config/database'
import { AppError } from '../../utils/AppError'

export async function startConversation(soulId: string, userId: string, mode: string = 'text') {
  // Verify soul is ready
  const soul = await prisma.soul.findFirst({
    where: { id: soulId, ownerUserId: userId, deletedAt: null },
  })
  if (!soul) throw new AppError('Soul not found', 404)
  if (soul.status !== 'ready') {
    throw new AppError('Soul is not ready for conversation. Please upload more memories.', 422, 'SOUL_NOT_READY')
  }
  if (!soul.consentVerifiedAt) {
    throw new AppError('Consent must be verified before starting a conversation.', 403, 'CONSENT_REQUIRED')
  }

  return prisma.conversation.create({
    data: {
      soulId,
      userId,
      mode: mode as any,
    },
  })
}

export async function endConversation(conversationId: string, userId: string): Promise<void> {
  const conv = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
  })
  if (!conv) throw new AppError('Conversation not found', 404)

  const endedAt = new Date()
  const durationSeconds = Math.floor((endedAt.getTime() - conv.startedAt.getTime()) / 1000)

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { status: 'ended', endedAt, durationSeconds },
  })
}

export async function listConversations(userId: string) {
  return prisma.conversation.findMany({
    where: { userId },
    orderBy: { startedAt: 'desc' },
    include: {
      soul: { select: { displayName: true, avatarUrl: true } },
    },
    take: 50,
  })
}

export async function getConversationMessages(conversationId: string, userId: string) {
  const conv = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
  })
  if (!conv) throw new AppError('Conversation not found', 404)

  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      role: true,
      contentType: true,
      textContent: true,
      audioDuration: true,
      createdAt: true,
    },
  })
}

export async function addNote(conversationId: string, userId: string, note: string): Promise<void> {
  const conv = await prisma.conversation.findFirst({ where: { id: conversationId, userId } })
  if (!conv) throw new AppError('Conversation not found', 404)
  await prisma.conversation.update({ where: { id: conversationId }, data: { sessionNotes: note } })
}
