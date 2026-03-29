import { Router } from 'express'
import { register, login, refresh, logout, deleteMyAccount } from '../controllers/auth.controller'
import { requireAuth } from '../middleware/auth'
import { authLimiter } from '../middleware/rateLimiter'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.post('/refresh', refresh)
router.post('/logout', logout)
router.delete('/account', requireAuth, deleteMyAccount)

export default router
