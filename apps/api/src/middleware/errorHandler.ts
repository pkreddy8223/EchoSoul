import { Request, Response, NextFunction } from 'express'
import { AppError } from '../utils/AppError'
import { logger } from '../utils/logger'

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        code: err.code,
      },
    })
    return
  }

  // Unexpected error
  logger.error({ err, path: req.path, method: req.method }, 'Unhandled error')
  res.status(500).json({
    error: {
      message: 'Internal server error',
    },
  })
}
