import type { Data } from '../types'
import { formatDate, formatResult, sortByDate } from '../storage'

type Props = { data: Data; setData: React.Dispatch<React.SetStateAction<Data>> }

export default function HistoryScreen({ data, setData }: Props) {
  const sessions = sortByDate(data.sessions)

  const remove = (id: string) => {
    if (confirm('Excluir este registro?')) setData((d) => ({ ...d, sessions: d.sessions.filter((s) => s.id !== id) }))
  }

  return (
    <section className="screen">
      <h1>Histórico</h1>

      {sessions.length === 0 && <p className="muted">Nenhum treino realizado ainda.</p>}

      {sessions.map((s) => (
        <div key={s.id} className="card">
          <div className="row between">
            <div className="col">
              <h2>{s.name}</h2>
              <span className="muted small">
                {formatDate(s.date)}
                {s.extra && ' · Adicional'}
              </span>
            </div>
            <button className="icon-btn" onClick={() => remove(s.id)} aria-label="Excluir registro">
              ✕
            </button>
          </div>
          {s.exercises.length > 0 && (
            <ul className="list">
              {s.exercises.map((e, i) => (
                <li key={i}>
                  <strong>{e.exercise}</strong>
                  <span className="muted small">{formatResult(e)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  )
}
