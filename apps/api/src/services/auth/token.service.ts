import jwt from 'jsonwebtoken'
import { randomBytes } from 'crypto'
import { env } from '../../config/environment'
import { prisma } from '../../config/database'

export interface AccessTokenPayload {
  sub: string // userId
  email: string
  tier: string
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as jwt.SignOptions)
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload
}

export async function createRefreshToken(userId: string): Promise<string> {
  const token = randomBytes(64).toString('hex')
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7) // 7 days

  await prisma.refreshToken.create({
    data: { userId, token, expiresAt },
  })

  return token
}

export async function rotateRefreshToken(
  oldToken: string,
): Promise<{ userId: string; newToken: string } | null> {
  const record = await prisma.refreshToken.findUnique({ where: { token: oldToken } })

  if (!record || record.expiresAt < new Date()) {
    if (record) {
      await prisma.refreshToken.delete({ where: { id: record.id } })
    }
    return null
  }

  // Delete old token and issue new one (rotation)
  await prisma.refreshToken.delete({ where: { id: record.id } })
  const newToken = await createRefreshToken(record.userId)
  return { userId: record.userId, newToken }
}

export async function revokeRefreshToken(token: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { token } })
}

export async function revokeAllUserTokens(userId: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { userId } })
}
