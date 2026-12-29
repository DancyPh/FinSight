import { useEffect, useState, type FormEvent } from 'react'

type Props = { symbol: string; onSelect: (symbol: string) => void }

const send = (url: string, method: string, body?: object) =>
  fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })

export default function Account({ symbol, onSelect }: Props) {
  const [email, setEmail] = useState<string | null>(null)
  const [list, setList] = useState<string[]>([])
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  async function load() {
    const me = await fetch('/api/me')
    if (!me.ok) return
    setEmail((await me.json()).email)
    const res = await fetch('/api/me/watchlist')
    if (res.ok) setList(await res.json())
  }

  useEffect(() => { load().catch(console.error) }, [])

  async function auth(action: 'login' | 'register') {
    setError('')
    const res = await send(`/api/auth/${action}`, 'POST', form)
    if (!res.ok) return setError((await res.json()).error)
    setForm({ email: '', password: '' })
    await load()
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    auth('login').catch(() => setError('Khong ket noi duoc server'))
  }

  async function toggle() {
    const res = list.includes(symbol)
      ? await send(`/api/me/watchlist/${symbol}`, 'DELETE')
      : await send('/api/me/watchlist', 'POST', { symbol })
    if (res.ok) await load()
  }

  async function logout() {
    const res = await send('/api/auth/logout', 'POST')
    if (res.ok) { setEmail(null); setList([]) }
  }

  if (!email) {
    return (
      <form onSubmit={submit}>
        <input type="email" placeholder="Email" value={form.email} required
          onChange={e => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Mật khẩu (từ 8 ký tự)" value={form.password} required
          onChange={e => setForm({ ...form, password: e.target.value })} />
        <button type="submit">Đăng nhập</button>
        <button type="button" onClick={() => auth('register').catch(console.error)}>Đăng ký</button>
        {error && <p role="alert">{error}</p>}
      </form>
    )
  }

  return (
    <section>
      <p>{email} <button onClick={logout}>Đăng xuất</button></p>
      <button onClick={toggle}>
        {list.includes(symbol) ? `Bỏ theo dõi ${symbol}` : `Theo dõi ${symbol}`}
      </button>
      <p>
        Đang theo dõi:{' '}
        {list.map(s => <button key={s} onClick={() => onSelect(s)}>{s}</button>)}
      </p>
    </section>
  )
}