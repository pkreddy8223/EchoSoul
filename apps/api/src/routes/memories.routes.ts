import { Router } from 'express'
import { getPresignedUrl, register, list, remove } from '../controllers/memories.controller'
import { requireAuth } from '../middleware/auth'

const router = Router({ mergeParams: true })

router.use(requireAuth)

router.get('/', list)
router.post('/upload-url', getPresignedUrl)
router.post('/', register)
router.delete('/:memoryId', remove)

export default router
