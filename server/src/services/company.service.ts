import { vn } from 'vnstock-js'
import { prisma } from '../db.js'

const MAX_AGE = 90 * 24 * 60 * 60 * 1000

export async function syncCompanies(list: { symbol: string; companyName?: string }[]) {
  const saved = await prisma.company.findMany()
  const bySymbol = new Map(saved.map(c => [c.symbol, c]))

  for (const { symbol, companyName } of list) {
    const old = bySymbol.get(symbol)
    if (old?.industry && Date.now() - old.updatedAt.getTime() < MAX_AGE) continue

    try {
      const info = await vn.stock(symbol).company()
      const data = {
        name: companyName ?? symbol,
        // nguồn trả rỗng thì không ghi đè dữ liệu cũ
        ...(info.industry && { industry: info.industry }),
        ...(info.profile && { profile: info.profile }),
      }
      await prisma.company.upsert({
        where: { symbol },
        update: data,
        create: { symbol, ...data },
      })
    } catch (err) {
      console.warn('Chua lay duoc thong tin', symbol, (err as Error).message)
    }
  }
}