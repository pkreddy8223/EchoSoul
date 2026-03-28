import { Redis } from 'ioredis'
import { env } from './environment'
import { logger } from '../utils/logger'

let redisClient: Redis | null = null

export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null, // Required for BullMQ
      enableReadyCheck: false,
    })

    redisClient.on('connect', () => logger.info('Redis connected'))
    redisClient.on('error', (err) => logger.error({ err }, 'Redis error'))
  }
  return redisClient
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit()
    redisClient = null
  }
}
