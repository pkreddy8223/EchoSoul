import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { getUploadUrl, registerMemory, listMemories, deleteMemory } from '../services/memory/memory.service'
import { AppError } from '../utils/AppError'
import { AuthRequest } from '../middleware/auth'

const uploadUrlSchema = z.object({
  type: z.enum(['audio', 'text_message', 'email', 'letter', 'photo', 'video', 'social_export', 'document']),
  filename: z.string().min(1),
  contentType: z.string().min(1),
})

const registerMemorySchema = z.object({
  type: z.enum(['audio', 'text_message', 'email', 'letter', 'photo', 'video', 'social_export', 'document']),
  sourceLabel: z.string().optional(),
  s3Key: z.string().min(1),
  fileSizeBytes: z.number().int().optional(),
  durationSeconds: z.number().optional(),
  metadata: z.record(z.unknown()).optional(),
})

export async function getPresignedUrl(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = uploadUrlSchema.safeParse(req.body)
    if (!body.success) throw new AppError(body.error.errors[0].message, 400)

    const { id: userId } = (req as AuthRequest).user
    const result = await getUploadUrl(
      req.params.soulId, userId,
      body.data.type, body.data.filename, body.data.contentType,
    )
    res.json(result)
  } catch (err) { next(err) }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = registerMemorySchema.safeParse(req.body)
    if (!body.success) throw new AppError(body.error.errors[0].message, 400)

    const { id: userId } = (req as AuthRequest).user
    const memory = await registerMemory(req.params.soulId, userId, body.data)
    res.status(201).json({ memory })
  } catch (err) { next(err) }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const memories = await listMemories(req.params.soulId, userId)
    res.json({ memories })
  } catch (err) { next(err) }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    await deleteMemory(req.params.memoryId, req.params.soulId, userId)
    res.status(204).send()
  } catch (err) { next(err) }
}
