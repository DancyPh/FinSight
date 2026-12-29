import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries, LineSeries, HistogramSeries } from 'lightweight-charts'
import Screener from './components/Screener'
import Account from './components/Account'
import './App.css'

type Bar = { time: string; open: number; high: number; low: number; close: number; volume: number }

function movingAverage(bars: Bar[], n: number) {
  return bars.slice(n - 1).map((b, i) => ({
    time: b.time,
    value: bars.slice(i, i + n).reduce((s, x) => s + x.close, 0) / n,
  }))
}

function buildChart(el: HTMLDivElement) {
  const chart = createChart(el, { autoSize: true })
  const candle = chart.addSeries(CandlestickSeries)
  const ma = chart.addSeries(LineSeries, { color: '#2962ff', lineWidth: 2 })
  const volume = chart.addSeries(HistogramSeries, { priceScaleId: 'volume', priceFormat: { type: 'volume' } })
  chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })
  candle.priceScale().applyOptions({ scaleMargins: { top: 0.05, bottom: 0.25 } })
  const ma50 = chart.addSeries(LineSeries, { color: '#ff9800', lineWidth: 2 })
  return { chart, candle, ma, ma50, volume }
}

export default function App() {
  const [symbol, setSymbol] = useState('FPT')
  const [shown, setShown] = useState('')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const api = useRef<ReturnType<typeof buildChart> | null>(null)

  useEffect(() => {
    api.current = buildChart(box.current!)
    return () => { api.current?.chart.remove(); api.current = null }
  }, [])

  useEffect(() => {
    let active = true
    let timer: number | undefined

    fetch(`/api/stocks/${symbol}/history`)
      .then(res => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(({ history }: { history: Bar[] }) => {
        if (!active || !api.current) return
        const { chart, candle, ma, ma50, volume } = api.current
        ma50.setData(movingAverage(history, 50))
        candle.setData(history)
        ma.setData(movingAverage(history, 20))
        volume.setData(history.map(b => ({
          time: b.time,
          value: b.volume,
          color: b.close >= b.open ? '#26a69a80' : '#ef535080',
        })))
        chart.timeScale().fitContent()
        setShown(symbol)
        setError('')
      })
      .catch(() => {
        if (!active) return
        setError(`Chưa tải được ${symbol}, đang thử lại...`)
        timer = window.setTimeout(() => setAttempt(a => a + 1), 5000)
      })

    return () => { active = false; window.clearTimeout(timer) }
  }, [symbol, attempt])

  return (
  <>
    <header>
      <h1>FinSight</h1>
      <div className="account"><Account symbol={symbol} onSelect={setSymbol} /></div>
    </header>
    <main>
      <div className="panel">
        <h2>
          {shown || symbol}
          <span className="legend">MA20 xanh, MA50 cam</span>
        </h2>
        {error && <p role="alert">{error}</p>}
        <div ref={box} className="chart" />
      </div>
      <Screener onSelect={setSymbol} />
    </main>
  </>
)
}