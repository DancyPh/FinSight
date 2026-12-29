import { Router } from 'express'
import { prisma } from '../db.js'
import { normalizeSymbol } from '../services/stock.service.js'
import { getStoredHistory } from '../services/price.service.js'

export const stockRouter = Router()

// thong tin cong ty
stockRouter.get('/:symbol', async (req, res) => {
  const symbol = normalizeSymbol(req.params.symbol)
  if (!symbol) return res.status(400).json({ error: 'Ma khong hop le' })
  try {
    const company = await prisma.company.findUnique({ where: { symbol } })
    if (!company) return res.status(404).json({ error: 'Chua co thong tin' })
    res.json(company)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Khong the lay thong tin' })
  }
})

// lich su gia
stockRouter.get('/:symbol/history', async (req, res) => {
  const symbol = normalizeSymbol(req.params.symbol)
  if (!symbol) return res.status(400).json({ error: 'Ma khong hop le' })
  try {
    res.json({ history: await getStoredHistory(symbol) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Khong the lay du lieu' })
  }
})