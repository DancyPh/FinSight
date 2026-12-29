import { Router } from 'express'
import { prisma } from '../db.js'
import { requireAuth } from '../middleware/auth.js'
import { normalizeSymbol } from '../services/stock.service.js'

export const meRouter = Router()
meRouter.use(requireAuth)

meRouter.get('/', async (_req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: res.locals.userId },
    select: { id: true, email: true },
  })
  if (!user) return res.status(401).json({ error: 'Chua dang nhap' })
  res.json(user)
})

meRouter.get('/watchlist', async (_req, res) => {
  const items = await prisma.watchlist.findMany({
    where: { userId: res.locals.userId },
    orderBy: { symbol: 'asc' },
  })
  res.json(items.map(i => i.symbol))
})

meRouter.post('/watchlist', async (req, res) => {
  const symbol = normalizeSymbol(String(req.body?.symbol ?? ''))
  if (!symbol) return res.status(400).json({ error: 'Ma khong hop le' })
  const data = { userId: res.locals.userId as number, symbol }
  await prisma.watchlist.upsert({
    where: { userId_symbol: data },
    update: {},
    create: data,
  })
  res.status(201).json(data)
})

meRouter.delete('/watchlist/:symbol', async (req, res) => {
  const symbol = normalizeSymbol(req.params.symbol)
  if (!symbol) return res.status(400).json({ error: 'Ma khong hop le' })
  await prisma.watchlist.deleteMany({ where: { userId: res.locals.userId, symbol } })
  res.status(204).end()
})