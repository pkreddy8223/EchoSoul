import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { listSouls, getSoul, createSoul, updateSoul, deleteSoul, getSoulReadiness } from '../services/soul/soul.service'
import { AppError } from '../utils/AppError'
import { AuthRequest } from '../middleware/auth'

const createSoulSchema = z.object({
  displayName: z.string().min(1).max(100),
  relationship: z.enum([
    'parent', 'child', 'spouse', 'sibling',
    'grandparent', 'grandchild', 'friend', 'colleague', 'other',
  ]),
  birthDate: z.string().optional(),
  deathDate: z.string().optional(),
  bio: z.string().max(2000).optional(),
})

const updateSoulSchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  bio: z.string().max(2000).optional(),
  avatarUrl: z.string().url().optional(),
  coverPhotoUrl: z.string().url().optional(),
  isPublic: z.boolean().optional(),
})

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const souls = await listSouls(userId)
    res.json({ souls })
  } catch (err) { next(err) }
}

export async function get(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const soul = await getSoul(req.params.soulId, userId)
    res.json({ soul })
  } catch (err) { next(err) }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = createSoulSchema.safeParse(req.body)
    if (!body.success) throw new AppError(body.error.errors[0].message, 400)

    const { id: userId } = (req as AuthRequest).user
    const soul = await createSoul(userId, body.data)
    res.status(201).json({ soul })
  } catch (err) { next(err) }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = updateSoulSchema.safeParse(req.body)
    if (!body.success) throw new AppError(body.error.errors[0].message, 400)

    const { id: userId } = (req as AuthRequest).user
    const soul = await updateSoul(req.params.soulId, userId, body.data)
    res.json({ soul })
  } catch (err) { next(err) }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    await deleteSoul(req.params.soulId, userId)
    res.status(204).send()
  } catch (err) { next(err) }
}

export async function readiness(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const result = await getSoulReadiness(req.params.soulId, userId)
    res.json(result)
  } catch (err) { next(err) }
}
