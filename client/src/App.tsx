
import './App.css'
import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries } from 'lightweight-charts'
import Screener from './components/Screener'

type Bar = { time: string; open: number; high: number; low: number; close: number }

export default function App() {
  const [symbol, setSymbol] = useState('FPT')
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chart = createChart(box.current!, { autoSize: true })
    const series = chart.addSeries(CandlestickSeries)
    let active = true

    fetch(`/api/stocks/${symbol}/history`)
      .then(res => {
        if (!res.ok) throw new Error('Khong lay duoc du lieu')
        return res.json()
      })
      .then((data: { history: Bar[] }) => {
        if (!active) return
        series.setData(data.history)
        chart.timeScale().fitContent()
      })
      .catch(console.error)

    return () => { active = false; chart.remove() }
  }, [symbol])

  return (
    <>
      <h2>{symbol}</h2>
      <div ref={box} style={{ height: 400 }} />
      <Screener onSelect={setSymbol} />
    </>
  )
}