import { prisma } from '../db.js'
import { computeSignal } from './indicators.js'



// tinh toan ma20 va volume ratio, loc theo dieu kien
export async function screen(aboveMa20: boolean, volumeUp: boolean) {
  const symbols = await prisma.company.findMany({
    select: { symbol: true },
  })

  const results = await Promise.all(symbols.map(async ({ symbol }) => {
    const rows = await prisma.dailyPrice.findMany({
      where: { symbol }, orderBy: { date: 'desc' }, take: 21,
    })
    const signal = computeSignal(rows.map(r => ({ close: r.close, volume: Number(r.volume) })))
    return signal && { symbol, ...signal }
    //if (rows.length < 21) return null

    // const last = rows[0]!
    // const ma20 = avg(rows.slice(0, 20).map(r => r.close))
    // const avgVol = avg(rows.slice(1).map(r => Number(r.volume)))
    // return {
    //   symbol,
    //   close: last.close,
    //   ma20: Math.round(ma20),
    //   volumeRatio: +(Number(last.volume) / avgVol).toFixed(2),
    // }
  }))

  return results
    .filter(r => r !== null)
    .filter(r => !aboveMa20 || r.close > r.ma20)
    .filter(r => !volumeUp || r.volumeRatio > 1)
}