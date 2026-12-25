import { Router } from 'express'
import { getHistory, getInfo, nameCompany, normalizeSymbol } from '../services/stock.service.js'
import { getStoredHistory } from '../services/price.service.js'

export const stockRouter = Router()

stockRouter.get('/:symbol/history', async (req, res) => {
  const symbol = normalizeSymbol(req.params.symbol)
  if (!symbol) return res.status(400).json({ error: 'Ma khong hop le' })
  try {
   const history = await getStoredHistory(symbol)
  const [info, name] = await Promise.all([
    getInfo(symbol).catch(() => null),
    nameCompany(symbol).catch(() => null),
  ])
  res.json({ company: { ...info, name }, history })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Khong the lay du lieu' })
  }
})