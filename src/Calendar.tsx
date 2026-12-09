import { useState } from 'react'
import { ChevronIcon } from './icons'
import { today } from './storage'

const WEEK = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const pad = (n: number) => String(n).padStart(2, '0')

/** Calendário mensal compacto: dias com treino ficam com uma bolinha verde. */
export default function Calendar({ dates }: { dates: Set<string> }) {
  const now = today()
  const [ny, nm] = now.split('-').map(Number)
  const [{ y, m }, setMonth] = useState({ y: ny, m: nm })
  const first = new Date(y, m - 1, 1)
  const days = new Date(y, m, 0).getDate()
  const label = first.toLocaleDateString('pt-BR', { month: 'long' })
  const move = (delta: number) => {
    const d = new Date(y, m - 1 + delta, 1)
    setMonth({ y: d.getFullYear(), m: d.getMonth() + 1 })
  }

  return (
    <div className="calendar">
      <div className="row between calendar-head">
        <button className="icon-btn" aria-label="Mês anterior" onClick={() => move(-1)}>
          <ChevronIcon className="chevron flip" />
        </button>
        <span className="calendar-title">
          {label[0].toUpperCase() + label.slice(1)}
          {y !== ny && ` ${y}`}
        </span>
        <button className="icon-btn" aria-label="Próximo mês" onClick={() => move(1)}>
          <ChevronIcon className="chevron" />
        </button>
      </div>
      <div className="calendar-grid">
        {WEEK.map((w, i) => (
          <span key={i} className="calendar-week">{w}</span>
        ))}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${y}-${pad(m)}-${pad(i + 1)}`
          const done = dates.has(iso)
          const cls = ['calendar-day', done && 'done', iso === now && 'today'].filter(Boolean).join(' ')
          return (
            <span key={i} className={cls} aria-label={done ? `${i + 1}, treino feito` : undefined}>
              {i + 1}
            </span>
          )
        })}
      </div>
    </div>
  )
}
