import { Router } from 'express'
import { screen } from '../services/screener.service.js'

export const screenerRouter = Router()

screenerRouter.get('/', async (req, res) => {
  try {
    const { aboveMa20, volumeUp } = req.query
    res.json(await screen(aboveMa20 === 'true', volumeUp === 'true'))
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Khong the loc co phieu' })
  }
})