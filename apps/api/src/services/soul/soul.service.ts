import { Prisma } from '@prisma/client'
import { prisma } from '../../config/database'
import { AppError } from '../../utils/AppError'

export async function listSouls(userId: string) {
  return prisma.soul.findMany({
    where: { ownerUserId: userId, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      displayName: true,
      relationship: true,
      avatarUrl: true,
      status: true,
      readinessScore: true,
      voiceCloneStatus: true,
      consentVerifiedAt: true,
      createdAt: true,
    },
  })
}

export async function getSoul(soulId: string, userId: string) {
  const soul = await prisma.soul.findFirst({
    where: { id: soulId, ownerUserId: userId, deletedAt: null },
  })
  if (!soul) throw new AppError('Soul not found', 404)
  return soul
}

export async function createSoul(
  userId: string,
  data: {
    displayName: string
    relationship: string
    birthDate?: string
    deathDate?: string
    bio?: string
  },
) {
  return prisma.soul.create({
    data: {
      ownerUserId: userId,
      displayName: data.displayName,
      relationship: data.relationship as Prisma.SoulCreateInput['relationship'],
      birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
      deathDate: data.deathDate ? new Date(data.deathDate) : undefined,
      bio: data.bio,
    },
  })
}

export async function updateSoul(
  soulId: string,
  userId: string,
  data: Partial<{
    displayName: string
    bio: string
    avatarUrl: string
    coverPhotoUrl: string
    isPublic: boolean
  }>,
) {
  await getSoul(soulId, userId) // Ownership check
  return prisma.soul.update({
    where: { id: soulId },
    data,
  })
}

export async function deleteSoul(soulId: string, userId: string): Promise<void> {
  await getSoul(soulId, userId) // Ownership check
  // Soft delete; background job handles S3/Pinecone/ElevenLabs cleanup
  await prisma.soul.update({
    where: { id: soulId },
    data: { deletedAt: new Date(), status: 'archived' },
  })
}

export async function getSoulReadiness(soulId: string, userId: string) {
  const soul = await getSoul(soulId, userId)

  const memoryStats = await prisma.memoryItem.groupBy({
    by: ['type'],
    where: { soulId, processingStatus: 'complete' },
    _count: true,
  })

  const totalMemories = memoryStats.reduce((sum, s) => sum + s._count, 0)
  const audioMemories = memoryStats
    .filter((s) => s.type === 'audio')
    .reduce((sum, s) => sum + s._count, 0)
  const textMemories = totalMemories - audioMemories

  const consentVerified = soul.consentVerifiedAt !== null
  const hasVoice = soul.voiceCloneStatus === 'ready'

  // Readiness score calculation
  let score = 0
  if (consentVerified) score += 20
  if (totalMemories >= 3) score += 20
  if (textMemories >= 2) score += 20
  if (audioMemories >= 1) score += 20
  if (hasVoice) score += 20

  return {
    score,
    hasVoice,
    memoryCount: totalMemories,
    textMemoryCount: textMemories,
    audioMemoryCount: audioMemories,
    consentVerified,
    isReady: score >= 60,
  }
}
