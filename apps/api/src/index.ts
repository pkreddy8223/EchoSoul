import 'dotenv/config'
import { createServer } from 'http'
import { createApp } from './app'
import { setupSocketServer } from './socket'
import { connectDatabase, disconnectDatabase } from './config/database'
import { getRedisClient, disconnectRedis } from './config/redis'
import { env } from './config/environment'
import { logger } from './utils/logger'

async function main() {
  // Connect to database
  await connectDatabase()

  // Initialize Redis (eager connect to surface errors early)
  getRedisClient()

  const app = createApp()
  const httpServer = createServer(app)
  setupSocketServer(httpServer)

  httpServer.listen(env.PORT, () => {
    logger.info(`EchoSoul API running on port ${env.PORT} [${env.NODE_ENV}]`)
  })

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down...`)
    httpServer.close(async () => {
      await disconnectDatabase()
      await disconnectRedis()
      process.exit(0)
    })
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
}

main().catch((err) => {
  logger.error({ err }, 'Fatal startup error')
  process.exit(1)
})
