import { vn } from 'vnstock-js'

// get company name by symbol
export const nameCompany = async (symbol: string) => {
  const list = await vn.symbols()
  return list.find(s => s.symbol === symbol)?.companyName ?? null
}
// normalize symbol to uppercase and trim whitespace
export const normalizeSymbol = (raw: string) => {
  const symbol = raw.trim().toUpperCase()
  return /^[A-Z0-9]{3}$/.test(symbol) ? symbol : null
}

// get stock info by symbol
export function getInfo(symbol: string) {
  return vn.stock(symbol).company();
}

// get stock history by symbol
export function getHistory(symbol: string) {
  return vn.stock(symbol).history('6mo');
}