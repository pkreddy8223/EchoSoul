import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../services/auth/token.service'
import { AppError } from '../utils/AppError'

export interface AuthRequest extends Request {
  user: {
    id: string
    email: string
    tier: string
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Missing authorization header', 401)
    }

    const token = authHeader.slice(7)
    const payload = verifyAccessToken(token)

    ;(req as AuthRequest).user = {
      id: payload.sub,
      email: payload.email,
      tier: payload.tier,
    }

    next()
  } catch (err) {
    if (err instanceof AppError) {
      next(err)
    } else {
      next(new AppError('Invalid or expired token', 401))
    }
  }
}
