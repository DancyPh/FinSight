const avg = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length

// rows: phien moi nhat dung dau
export function computeSignal(rows: { close: number; volume: number }[]) {
  if (rows.length < 21) return null
  const [last, ...rest] = rows
  const ma20 = avg(rows.slice(0, 20).map(r => r.close))
  const avgVolume = avg(rest.slice(0, 20).map(r => r.volume))
  return {
    close: last!.close,
    ma20: Math.round(ma20),
    volumeRatio: +(last!.volume / avgVolume).toFixed(2),
    changePct: +((last!.close / rows[1]!.close - 1) * 100).toFixed(2),
  }
}