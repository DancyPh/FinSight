import 'dotenv/config'
import { createHmac } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import cron from 'node-cron'

const SYMBOL = 'FPT'
const TZ = 'Asia/Ho_Chi_Minh'
const DIR = `data/${SYMBOL}`

const key = process.env.DNSE_API_KEY!
const secret = process.env.DNSE_API_SECRET!

let tickFile = '', expectedFile = ''
let prevTotal = 0, count = 0, matched = 0, traded = 0
let running = false
let socket: WebSocket | undefined
let retryTimer: NodeJS.Timeout | undefined
let statsTimer: NodeJS.Timeout | undefined

function initCsv(file: string, header: string) {
  if (!existsSync(file)) writeFileSync(file, header + '\n')
}

// gio san gui co the la {Seconds, Nanos} hoac chuoi ISO
function exchangeTime(t: any) {
  if (t?.Seconds) return new Date(t.Seconds * 1000 + (t.Nanos ?? 0) / 1e6).toISOString()
  return typeof t === 'string' ? t : ''
}

function saveTick(m: any) {
  const total = Number(m.totalVolumeTraded)
  const volume = Number(m.matchQtty)

  if (prevTotal && total > prevTotal) {
    count++
    matched += volume
    traded += total - prevTotal
  }
  prevTotal = Math.max(prevTotal, total)

  appendFileSync(tickFile,
    `${new Date().toISOString()},${m.matchPrice},${volume},${m.side},${total},${exchangeTime(m.time)}\n`)
}

function saveExpectedPrice(m: any) {
  const time = exchangeTime(m.time) || new Date().toISOString()
  appendFileSync(expectedFile,
    [time, m.symbol, m.marketId, m.boardId, m.closePrice,
      m.expectedTradePrice, m.expectedTradeQuantity].join(',') + '\n')
}

function connect() {
  const ws = new WebSocket('wss://ws-openapi.dnse.com.vn/v1/stream?encoding=json')
  socket = ws
  const send = (msg: object) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg))
  }
  let ping: NodeJS.Timeout | undefined
  let authSent = false

  ws.onmessage = ({ data }) => {
    let m: any
    try { m = JSON.parse(String(data)) } catch { return console.warn('Tin loi', String(data)) }
    const action = m.action ?? m.a

    // tin dau tien la loi chao, sau do moi dang nhap
    if (!authSent) {
      authSent = true
      const timestamp = Math.floor(Date.now() / 1000)
      const nonce = String(Date.now() * 1000)
      const signature = createHmac('sha256', secret)
        .update(`${key}:${timestamp}:${nonce}`).digest('hex')
      return send({ action: 'auth', api_key: key, signature, timestamp, nonce })
    }
    if (action === 'auth_success') {
      console.log('Dang nhap thanh cong')
      ping = setInterval(() => send({ action: 'ping' }), 25_000)
      return send({
        action: 'subscribe',
        channels: [
          { name: 'tick_extra.G1.json', symbols: [SYMBOL] },
          { name: 'expected_price.G1.json', symbols: [SYMBOL] },
        ],
      })
    }
    if (action === 'ping') return send({ action: 'pong' })
    if (action === 'auth_error' || action === 'error') return console.error(m.message ?? m.msg)
    if (m.T === 'e') return saveExpectedPrice(m)
    if (m.T === 'te') return saveTick(m)
    console.log('Other message:', m)
  }

  ws.onerror = () => console.error('Loi WebSocket')

  ws.onclose = (e) => {
    clearInterval(ping)
    if (!running) return
    // giu prevTotal de ti le phan anh phan bi mat
    console.warn('Mat ket noi', e.code, e.reason, '- noi lai sau 5 giay')
    retryTimer = setTimeout(connect, 5000)
  }
}

function start() {
  if (running) return
  running = true
  prevTotal = count = matched = traded = 0

  const day = new Date().toLocaleDateString('sv-SE', { timeZone: TZ })
  tickFile = `${DIR}/${day}-ticks.csv`
  expectedFile = `${DIR}/${day}-expected.csv`
  mkdirSync(DIR, { recursive: true })
  initCsv(tickFile, 'timestamp,matchPrice,matchQtty,side,totalVolumeTraded,exchangeTime')
  initCsv(expectedFile, 'timestamp,symbol,marketId,boardId,closePrice,expectedTradePrice,expectedTradeQuantity')

  console.log('Bat dau ghi', day)
  connect()
  statsTimer = setInterval(() => {
    const pct = traded ? ((matched / traded) * 100).toFixed(1) : '-'
    console.log(`${count} lan khop, ti le khoi luong ${pct}%`)
  }, 60_000)
}

function stop() {
  if (!running) return
  running = false
  clearTimeout(retryTimer)
  clearInterval(statsTimer)
  socket?.close()
  console.log('Da dung ghi')
}

if (!key || !secret) throw new Error('Thieu DNSE_API_KEY hoac DNSE_API_SECRET trong .env')

cron.schedule('55 8 * * 1-5', start, { timezone: TZ })
cron.schedule('0 15 * * 1-5', stop, { timezone: TZ })

// bat script giua gio giao dich thi ghi luon
const now = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}).formatToParts(new Date())
const part = (type: string) => now.find(p => p.type === type)!.value
const minutes = Number(part('hour')) * 60 + Number(part('minute'))
const weekend = ['Sat', 'Sun'].includes(part('weekday'))

if (!weekend && minutes >= 8 * 60 + 55 && minutes < 15 * 60) start()
else console.log('Dang cho den 8:55 ngay giao dich')