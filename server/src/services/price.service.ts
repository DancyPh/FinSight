import { prisma } from '../db.js'
import { fetchHistory  } from './stock.service.js'

// tai du lieu lich su cua mot co phieu vao database
export async function syncHistory(symbol: string) {
  const bars = await fetchHistory(symbol)

  for (const b of bars) {
    const date = new Date(b.time.slice(0, 10))
    const values = {
      open: b.open, high: b.high, low: b.low, close: b.close,
      volume: BigInt(b.volume),
    }
    await prisma.dailyPrice.upsert({
      where: { symbol_date: { symbol, date } },
      update: values,
      create: { symbol, date, ...values },
    })
  }
  return bars.length
}

// doc du lieu lich su tu database, neu chua co thi goi syncHistory de tai ve
export async function getStoredHistory(symbol: string) {
  let rows = await prisma.dailyPrice.findMany({
    where: { symbol },
    orderBy: { date: 'asc' },
  })

  // Chưa có dữ liệu thì tải về một lần
  if (rows.length === 0) {
    await syncHistory(symbol)
    rows = await prisma.dailyPrice.findMany({
      where: { symbol },
      orderBy: { date: 'asc' },
    })
  }

  return rows.map(({ date, volume, ...r }) => ({
    ...r,
    time: date.toISOString().slice(0, 10),
    volume: Number(volume),
  }))
}