import { Request, Response, NextFunction } from 'express'
import { prisma } from '../config/database'
import { env } from '../config/environment'
import { AppError } from '../utils/AppError'
import { AuthRequest } from './auth'

/**
 * Enforces server-side daily session limits.
 * Called before starting or resuming a conversation.
 */
export async function enforceSessionLimit(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { id: userId } = (req as AuthRequest).user
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const wellbeing = await prisma.userWellbeing.findUnique({
      where: { userId_date: { userId, date: today } },
    })

    if (wellbeing && wellbeing.totalSessionMinutes >= env.MAX_DAILY_SESSION_MINUTES) {
      throw new AppError(
        `Daily session limit reached (${env.MAX_DAILY_SESSION_MINUTES} min). Please try again tomorrow.`,
        429,
        'SESSION_LIMIT_REACHED',
      )
    }

    next()
  } catch (err) {
    next(err)
  }
}

/**
 * Crisis keyword detection — run on every user message before sending to LLM.
 * Returns true if a crisis was detected.
 */
const CRISIS_KEYWORDS = [
  'kill myself',
  'end my life',
  'suicide',
  'want to die',
  'not worth living',
  "can't go on",
  'no reason to live',
  'harm myself',
  'self harm',
]

export function detectCrisis(text: string): boolean {
  const lower = text.toLowerCase()
  return CRISIS_KEYWORDS.some((keyword) => lower.includes(keyword))
}

/**
 * Increments the user's daily session time by the given minutes.
 */
export async function recordSessionTime(userId: string, minutes: number): Promise<void> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  await prisma.userWellbeing.upsert({
    where: { userId_date: { userId, date: today } },
    create: {
      userId,
      date: today,
      totalSessionMinutes: minutes,
      conversationCount: 1,
    },
    update: {
      totalSessionMinutes: { increment: minutes },
      conversationCount: { increment: 1 },
    },
  })
}
