import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { list, get, create, update, remove, readiness } from '../controllers/souls.controller'
import { requireAuth } from '../middleware/auth'
import { AuthRequest } from '../middleware/auth'
import { prisma } from '../config/database'
import { AppError } from '../utils/AppError'

const router = Router()

router.use(requireAuth)

router.get('/', list)
router.post('/', create)
router.get('/:soulId', get)
router.patch('/:soulId', update)
router.delete('/:soulId', remove)
router.get('/:soulId/readiness', readiness)

// Consent endpoints
router.post('/:soulId/consent', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      consentType: z.enum(['data_use', 'voice_cloning', 'ai_persona']),
      verifierName: z.string().min(1),
      verifierRelationship: z.string().optional(),
      attestationText: z.string().min(10),
    })

    const body = schema.safeParse(req.body)
    if (!body.success) throw new AppError(body.error.errors[0].message, 400)

    const { id: userId } = (req as AuthRequest).user
    const { soulId } = req.params

    const soul = await prisma.soul.findFirst({ where: { id: soulId, ownerUserId: userId, deletedAt: null } })
    if (!soul) throw new AppError('Soul not found', 404)

    const record = await prisma.consentRecord.create({
      data: {
        soulId,
        userId,
        consentType: body.data.consentType,
        verifierName: body.data.verifierName,
        verifierRelationship: body.data.verifierRelationship,
        attestationText: body.data.attestationText,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    })

    // Mark soul consent verified once all three consent types are recorded
    const consentCount = await prisma.consentRecord.count({ where: { soulId } })
    if (consentCount >= 3) {
      await prisma.soul.update({
        where: { id: soulId },
        data: {
          consentVerifiedAt: new Date(),
          consentVerifierName: body.data.verifierName,
        },
      })
    }

    res.status(201).json({ record })
  } catch (err) { next(err) }
})

router.get('/:soulId/consent', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId } = (req as AuthRequest).user
    const { soulId } = req.params
    const soul = await prisma.soul.findFirst({ where: { id: soulId, ownerUserId: userId, deletedAt: null } })
    if (!soul) throw new AppError('Soul not found', 404)

    const records = await prisma.consentRecord.findMany({ where: { soulId } })
    res.json({ records })
  } catch (err) { next(err) }
})

export default router
