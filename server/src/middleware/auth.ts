import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'

export const requireAuth: RequestHandler = (req, res, next) => {
  try {
    const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: number }
    res.locals.userId = payload.userId
    next()
  } catch {
    res.status(401).json({ error: 'Chua dang nhap' })
  }
}