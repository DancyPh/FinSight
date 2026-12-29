import { useEffect, useState } from 'react'

// kieu Row
type Row = { symbol: string; close: number; ma20: number; volumeRatio: number; changePct: number }

export default function Screener({onSelect}: {onSelect: (symbol: string) => void}) {
  const [aboveMa20, setAboveMa20] = useState(false)
  const [volumeUp, setVolumeUp] = useState(false)
  const [rows, setRows] = useState<Row[]>([])
  const [status, setStatus] = useState('Đang tải...')

  useEffect(() => {
    let active = true
    setStatus('Đang tải...')
    fetch(`/api/screener?aboveMa20=${aboveMa20}&volumeUp=${volumeUp}`)
      .then(res => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((data: Row[]) => {
        if (!active) return
        
        setRows(data)
        setStatus(data.length ? `${data.length} mã` : 'Không có mã nào phù hợp')
      })
      .catch(() => {
        if (!active) return
        setRows([])
        setStatus('Không lấy được dữ liệu')
      })
    return () => { active = false }
  }, [aboveMa20, volumeUp])

  return (
    <section>
      <h2>Bộ lọc cổ phiếu <span className="legend">{status}</span></h2>
      <div className="filters">
        <label>
          <input type="checkbox" checked={aboveMa20}
            onChange={e => setAboveMa20(e.target.checked)} />
          Giá trên MA20
        </label>
        <label>
          <input type="checkbox" checked={volumeUp}
            onChange={e => setVolumeUp(e.target.checked)} />
          Khối lượng tăng
        </label>
      </div>
      <div className="table">
        <table>
          <thead>
            <tr><th>Mã</th><th>Giá</th><th>MA20</th><th>Tỷ lệ KL</th><th>% đổi</th></tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.symbol} onClick={() => onSelect(r.symbol)} style={{ cursor: 'pointer' }}>
                <td>{r.symbol}</td>
                <td>{r.close.toLocaleString('vi-VN')}</td>
                <td>{r.ma20.toLocaleString('vi-VN')}</td>
                <td>{r.volumeRatio}</td>
                <td style={{ color: r.changePct >= 0 ? '#26a69a' : '#ef5350' }}>{r.changePct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

