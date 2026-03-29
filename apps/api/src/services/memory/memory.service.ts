import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { v4 as uuidv4 } from 'uuid'
import { s3Client, S3_BUCKET } from '../../config/s3'
import { prisma } from '../../config/database'
import { AppError } from '../../utils/AppError'

export async function getUploadUrl(
  soulId: string,
  userId: string,
  type: string,
  filename: string,
  contentType: string,
): Promise<{ uploadUrl: string; s3Key: string }> {
  const ext = filename.split('.').pop() ?? 'bin'
  const s3Key = `souls/${soulId}/memories/${uuidv4()}.${ext}`

  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: s3Key,
    ContentType: contentType,
    Metadata: {
      soulId,
      uploadedBy: userId,
      memoryType: type,
    },
  })

  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })
  return { uploadUrl, s3Key }
}

export async function registerMemory(
  soulId: string,
  userId: string,
  data: {
    type: string
    sourceLabel?: string
    s3Key: string
    fileSizeBytes?: number
    durationSeconds?: number
    metadata?: Record<string, unknown>
  },
) {
  return prisma.memoryItem.create({
    data: {
      soulId,
      uploadedBy: userId,
      type: data.type as any,
      sourceLabel: data.sourceLabel,
      s3Key: data.s3Key,
      s3Bucket: S3_BUCKET,
      fileSizeBytes: data.fileSizeBytes,
      durationSeconds: data.durationSeconds,
      metadata: data.metadata,
      processingStatus: 'pending',
    },
  })
  // TODO: Queue ingestion job via BullMQ
}

export async function listMemories(soulId: string, userId: string) {
  // Verify soul ownership
  const soul = await prisma.soul.findFirst({ where: { id: soulId, ownerUserId: userId, deletedAt: null } })
  if (!soul) throw new AppError('Soul not found', 404)

  return prisma.memoryItem.findMany({
    where: { soulId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      type: true,
      sourceLabel: true,
      fileSizeBytes: true,
      durationSeconds: true,
      processingStatus: true,
      createdAt: true,
    },
  })
}

export async function deleteMemory(memoryId: string, soulId: string, userId: string): Promise<void> {
  const soul = await prisma.soul.findFirst({ where: { id: soulId, ownerUserId: userId, deletedAt: null } })
  if (!soul) throw new AppError('Soul not found', 404)

  const memory = await prisma.memoryItem.findFirst({ where: { id: memoryId, soulId } })
  if (!memory) throw new AppError('Memory not found', 404)

  // Delete from S3
  if (memory.s3Key) {
    await s3Client.send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: memory.s3Key }))
  }

  // Delete chunks from DB (Pinecone cleanup TODO: via worker)
  await prisma.memoryChunk.deleteMany({ where: { memoryItemId: memoryId } })
  await prisma.memoryItem.delete({ where: { id: memoryId } })
}
