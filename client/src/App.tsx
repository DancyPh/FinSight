
import './App.css'
import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries, LineSeries, HistogramSeries } from 'lightweight-charts'
import Screener from './components/Screener'

type Bar = { time: string; open: number; high: number; low: number; close: number; volume: number }

export default function App() {
  const [symbol, setSymbol] = useState('FPT')
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chart = createChart(box.current!, { autoSize: true })
    const series = chart.addSeries(CandlestickSeries)

    const maLine = chart.addSeries(LineSeries, { color: '#2962ff', lineWidth: 2 })
    const volume = chart.addSeries(HistogramSeries, {
      priceScaleId: 'volume',
      priceFormat: { type: 'volume' },
    })
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })
    series.priceScale().applyOptions({ scaleMargins: { top: 0.05, bottom: 0.25 } })

    let active = true

    fetch(`/api/stocks/${symbol}/history`)
      .then(res => {
        if (!res.ok) throw new Error('Khong lay duoc du lieu')
        return res.json()
      })
      .then((data: { history: Bar[] }) => {
        if (!active) return;
        series.setData(data.history)
        maLine.setData(movingAverage(data.history, 20))
        volume.setData(data.history.map(b => ({
          time: b.time,
          value: b.volume,
          color: b.close >= b.open ? '#26a69a80' : '#ef535080',
        })))
        chart.timeScale().fitContent()
        series.setData(data.history)
        chart.timeScale().fitContent()
      })
      .catch(console.error)

    return () => { active = false; chart.remove() }
  }, [symbol])

  function movingAverage(bars: Bar[], n: number) {
  return bars.slice(n - 1).map((b, i) => ({
    time: b.time,
    value: bars.slice(i, i + n).reduce((s, x) => s + x.close, 0) / n,
  }))
}

  return (
    <>
      <h2>{symbol}</h2>
      <div ref={box} style={{ height: 400 }} />
      <Screener onSelect={setSymbol} />
    </>
  )
}