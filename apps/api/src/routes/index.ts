import { Router } from 'express'
import authRoutes from './auth.routes'
import soulsRoutes from './souls.routes'
import memoriesRoutes from './memories.routes'
import conversationsRoutes from './conversations.routes'
import wellbeingRoutes from './wellbeing.routes'

const router = Router()

router.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

router.use('/auth', authRoutes)
router.use('/souls', soulsRoutes)
router.use('/souls/:soulId/memories', memoriesRoutes)
router.use('/conversations', conversationsRoutes)
router.use('/wellbeing', wellbeingRoutes)

export default router
