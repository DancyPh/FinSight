import { Router, type Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../db.js'

export const authRouter = Router()

function setLogin(res: Response, userId: number) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '7d' })
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

authRouter.post('/register', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || !email.includes('@') ||
      typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Email hoac mat khau khong hop le' })
  }
  const address = email.trim().toLowerCase()
  if (await prisma.user.findUnique({ where: { email: address } })) {
    return res.status(409).json({ error: 'Email da duoc dung' })
  }
  const user = await prisma.user.create({
    data: { email: address, passwordHash: await bcrypt.hash(password, 10) },
  })
  setLogin(res, user.id)
  res.status(201).json({ id: user.id, email: user.email })
})

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Thieu email hoac mat khau' })
  }
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Sai email hoac mat khau' })
  }
  setLogin(res, user.id)
  res.json({ id: user.id, email: user.email })
})

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token').status(204).end()
})