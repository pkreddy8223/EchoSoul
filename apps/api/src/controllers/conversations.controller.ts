import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import {
  startConversation,
  endConversation,
  listConversations,
  getConversationMessages,
  addNote,
} from '../services/conversation/conversation.service'
import { AppError } from '../utils/AppError'
import { AuthRequest } from '../middleware/auth'

const startSchema = z.object({
  soulId: z.string().uuid(),
  mode: z.enum(['text', 'voice', 'mixed']).default('text'),
})

export async function start(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = startSchema.safeParse(req.body)
    if (!body.success) throw new AppError(body.error.errors[0].message, 400)

    const { id: userId } = (req as AuthRequest).user
    const conversation = await startConversation(body.data.soulId, userId, body.data.mode)
    res.status(201).json({ conversation })
  } catch (err) { next(err) }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const conversations = await listConversations(userId)
    res.json({ conversations })
  } catch (err) { next(err) }
}

export async function getMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const messages = await getConversationMessages(req.params.id, userId)
    res.json({ messages })
  } catch (err) { next(err) }
}

export async function end(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    await endConversation(req.params.id, userId)
    res.status(204).send()
  } catch (err) { next(err) }
}

export async function note(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { note: noteText } = z.object({ note: z.string().min(1) }).parse(req.body)
    const { id: userId } = (req as AuthRequest).user
    await addNote(req.params.id, userId, noteText)
    res.status(204).send()
  } catch (err) { next(err) }
}
