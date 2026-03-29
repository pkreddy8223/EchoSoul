import bcrypt from 'bcryptjs'
import { prisma } from '../../config/database'
import { AppError } from '../../utils/AppError'
import {
  signAccessToken,
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
} from './token.service'

const SALT_ROUNDS = 12

export async function registerUser(email: string, password: string, fullName: string) {
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    throw new AppError('Email already registered', 409)
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

  const user = await prisma.user.create({
    data: { email, passwordHash, fullName },
    select: {
      id: true,
      email: true,
      fullName: true,
      subscriptionTier: true,
      isEmailVerified: true,
      createdAt: true,
    },
  })

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    tier: user.subscriptionTier,
  })
  const refreshToken = await createRefreshToken(user.id)

  return { user, accessToken, refreshToken }
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email, deletedAt: null },
    select: {
      id: true,
      email: true,
      fullName: true,
      passwordHash: true,
      subscriptionTier: true,
      isEmailVerified: true,
      createdAt: true,
    },
  })

  if (!user) {
    throw new AppError('Invalid credentials', 401)
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash)
  if (!passwordValid) {
    throw new AppError('Invalid credentials', 401)
  }

  const { passwordHash: _, ...safeUser } = user

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    tier: user.subscriptionTier,
  })
  const refreshToken = await createRefreshToken(user.id)

  return { user: safeUser, accessToken, refreshToken }
}

export async function refreshTokens(oldRefreshToken: string) {
  const result = await rotateRefreshToken(oldRefreshToken)
  if (!result) {
    throw new AppError('Invalid or expired refresh token', 401)
  }

  const user = await prisma.user.findUnique({
    where: { id: result.userId },
    select: { id: true, email: true, subscriptionTier: true },
  })

  if (!user || (await prisma.user.findUnique({ where: { id: user.id } }))?.deletedAt) {
    throw new AppError('User not found', 401)
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    tier: user.subscriptionTier,
  })

  return { accessToken, refreshToken: result.newToken }
}

export async function logoutUser(refreshToken: string): Promise<void> {
  await revokeRefreshToken(refreshToken)
}

export async function deleteAccount(userId: string): Promise<void> {
  // Soft delete — cascade handled by background job for S3/Pinecone cleanup
  await prisma.user.update({
    where: { id: userId },
    data: { deletedAt: new Date() },
  })
}
