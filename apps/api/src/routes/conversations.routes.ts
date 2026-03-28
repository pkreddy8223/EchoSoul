import { Router } from 'express'
import { start, list, getMessages, end, note } from '../controllers/conversations.controller'
import { requireAuth } from '../middleware/auth'
import { enforceSessionLimit } from '../middleware/grievingSafety'

const router = Router()

router.use(requireAuth)

router.get('/', list)
router.post('/', enforceSessionLimit, start)
router.get('/:id/messages', getMessages)
router.patch('/:id', end)
router.post('/:id/note', note)

export default router
