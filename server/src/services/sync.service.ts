import { vn } from 'vnstock-js'
import { prisma } from '../db.js'
import { syncHistory } from './price.service.js'
import { syncCompanies } from './company.service.js'

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function retry(fn: () => PromiseLike<unknown>, times = 4) {
  for (let i = 1; ; i++) {
    try {
      return await fn()
    } catch (err) {
      if (i >= times) throw err
      console.warn(`Loi, thu lai lan ${i}`)
      await sleep(i * 5000)
    }
  }
}

async function syncList(symbols: string[]) {
  const failed: string[] = []
  for (const symbol of symbols) {
    try {
      await retry(() => syncHistory(symbol))
      console.log('OK', symbol)
    } catch (err) {
      console.error('Bo qua', symbol, (err as Error).message)
      failed.push(symbol)
    }
    await sleep(1000)
  }
  return failed
}

export async function syncVN30() {
  await retry(() => prisma.$queryRaw`SELECT 1`, 6) // đợi database sẵn sàng
  const list = await vn.symbols({ group: 'VN30' })
  await syncCompanies(list)

  let failed = await syncList(list.map(s => s.symbol))
  if (failed.length) {
    await sleep(60_000)
    failed = await syncList(failed) // chạy lại riêng các mã lỗi
  }
  console.log(failed.length ? `Con loi: ${failed.join(', ')}` : 'Xong tat ca')
}