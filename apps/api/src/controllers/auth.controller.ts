import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import {
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
  deleteAccount,
} from '../services/auth/auth.service'
import { AppError } from '../utils/AppError'
import { AuthRequest } from '../middleware/auth'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(1).max(100),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/api/v1/auth',
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = registerSchema.safeParse(req.body)
    if (!body.success) {
      throw new AppError(body.error.errors[0].message, 400)
    }

    const { user, accessToken, refreshToken } = await registerUser(
      body.data.email,
      body.data.password,
      body.data.fullName,
    )

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS)
    res.status(201).json({ user, accessToken })
  } catch (err) {
    next(err)
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = loginSchema.safeParse(req.body)
    if (!body.success) {
      throw new AppError('Invalid email or password format', 400)
    }

    const { user, accessToken, refreshToken } = await loginUser(
      body.data.email,
      body.data.password,
    )

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS)
    res.json({ user, accessToken })
  } catch (err) {
    next(err)
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.refreshToken
    if (!token) {
      throw new AppError('No refresh token', 401)
    }

    const { accessToken, refreshToken } = await refreshTokens(token)

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS)
    res.json({ accessToken })
  } catch (err) {
    next(err)
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.refreshToken
    if (token) {
      await logoutUser(token)
    }
    res.clearCookie('refreshToken', { path: '/api/v1/auth' })
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}

export async function deleteMyAccount(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    await deleteAccount(userId)
    res.clearCookie('refreshToken', { path: '/api/v1/auth' })
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
