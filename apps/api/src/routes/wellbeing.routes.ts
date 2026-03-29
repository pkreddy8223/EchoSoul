import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { requireAuth } from '../middleware/auth'
import { AuthRequest } from '../middleware/auth'
import { prisma } from '../config/database'
import { env } from '../config/environment'

const router = Router()
router.use(requireAuth)

router.get('/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id: userId } = (req as AuthRequest).user
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const wellbeing = await prisma.userWellbeing.findUnique({
      where: { userId_date: { userId, date: today } },
    })

    res.json({
      todayMinutes: wellbeing?.totalSessionMinutes ?? 0,
      todayConversations: wellbeing?.conversationCount ?? 0,
      dailyLimitMinutes: env.MAX_DAILY_SESSION_MINUTES,
      remainingMinutes: Math.max(
        0,
        env.MAX_DAILY_SESSION_MINUTES - (wellbeing?.totalSessionMinutes ?? 0),
      ),
    })
  } catch (err) { next(err) }
})

router.get('/resources', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const resources = await prisma.griefResource.findMany({
      where: { isActive: true },
      orderBy: { type: 'asc' },
    })
    res.json({ resources })
  } catch (err) { next(err) }
})

router.post('/check-in', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { response } = z.object({ response: z.string().min(1) }).parse(req.body)
    const { id: userId } = (req as AuthRequest).user
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    await prisma.userWellbeing.upsert({
      where: { userId_date: { userId, date: today } },
      create: {
        userId,
        date: today,
        safetyCheckResponses: [{ response, at: new Date().toISOString() }],
      },
      update: {
        safetyCheckResponses: { push: { response, at: new Date().toISOString() } } as any,
      },
    })

    res.status(204).send()
  } catch (err) { next(err) }
})

export default router
