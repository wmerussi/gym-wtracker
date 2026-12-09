import { useState } from 'react'
import type { Data } from '../types'
import { formatDate, formatResult, sessionsOf, unitLabel } from '../storage'

/** Exercícios já registrados: último registro e carga máxima. */
export default function ExercisesScreen({ data }: { data: Data }) {
  const [open, setOpen] = useState<string | null>(null)

  const names = [
    ...new Map(
      data.sessions.flatMap((s) => s.exercises.map((e) => [e.exercise.toLowerCase(), e.exercise] as const)),
    ).values(),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'))

  return (
    <section className="screen">
      <h1>Exercícios</h1>

      {names.length === 0 && (
        <p className="muted">Os exercícios aparecem aqui depois do primeiro treino registrado.</p>
      )}

      {names.map((name) => {
        const h = sessionsOf(data.sessions, name)
        // máximo na medida do último registro (não mistura kg com unidade)
        const unit = h[0].unit
        const best = Math.max(...h.filter((x) => x.unit === unit).map((x) => x.weight))
        const isOpen = open === name
        return (
          <div key={name} className="card">
            <button className="row between plain" onClick={() => setOpen(isOpen ? null : name)}>
              <div className="col">
                <h2>{name}</h2>
                <span className="muted small">
                  {formatDate(h[0].date)} · {formatResult(h[0])}
                </span>
              </div>
              <div className="col end">
                <span className="stat">{best} {unitLabel(unit)}</span>
                <span className="muted small">máx</span>
              </div>
            </button>
            {isOpen && (
              <ul className="list">
                {h.map((x, i) => (
                  <li key={i}>
                    <strong>{formatDate(x.date)}</strong>
                    <span className="muted small">{formatResult(x)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </section>
  )
}
