import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/environment'
import { apiLimiter } from './middleware/rateLimiter'
import { errorHandler } from './middleware/errorHandler'
import routes from './routes'

export function createApp() {
  const app = express()

  // Security headers
  app.use(helmet())

  // CORS
  app.use(
    cors({
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  )

  // Body parsing
  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true }))
  app.use(cookieParser())

  // Global rate limit
  app.use('/api', apiLimiter)

  // Routes
  app.use('/api/v1', routes)

  // 404
  app.use((_req, res) => {
    res.status(404).json({ error: { message: 'Not found' } })
  })

  // Error handler (must be last)
  app.use(errorHandler)

  return app
}
