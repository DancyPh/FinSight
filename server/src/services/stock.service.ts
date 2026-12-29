import { vn } from 'vnstock-js'

// Trim, uppercase and validate a stock symbol (3 characters, e.g. FPT)
export const normalizeSymbol = (raw: string) => {
  const symbol = raw.trim().toUpperCase()
  return /^[A-Z0-9]{3}$/.test(symbol) ? symbol : null
}

// Fetch company profile from the external source
export function fetchCompany(symbol: string) {
  return vn.stock(symbol).company()
}

// Fetch 6 months of daily prices from the external source
export function fetchHistory(symbol: string) {
  return vn.stock(symbol).history('6mo')
}