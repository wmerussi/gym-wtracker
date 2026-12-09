import { useState } from 'react'
import type { Data, Entry, ExerciseInput, Workout } from '../types'
import { lastInput, parseNum, today, unitLabel } from '../storage'
import { doneKey, selectAllOnFocus } from '../ui'
import { BackIcon, GearIcon, SwapIcon } from '../icons'

type Props = {
  data: Data
  setData: React.Dispatch<React.SetStateAction<Data>>
  workout: Workout
}

const isComplete = (v: ExerciseInput) =>
  parseNum(v.reps) > 0 && v.weight.trim() !== '' && parseNum(v.weight) >= 0

/** Página do treino: registra reps e kg de cada exercício. */
export default function SessionScreen({ data, setData, workout }: Props) {
  const session = data.session!
  // Exercício com as opções de peso abertas (engrenagem).
  const [optionsOpen, setOptionsOpen] = useState<string | null>(null)
  // Campos já vêm preenchidos com o último registro de cada exercício.
  const prefill = (entry: Entry) => lastInput(data.sessions, entry.exercise)
  // Em "un", mostra quantos kg aquilo representa (Configurações → kg por un).
  const kgPerUnit = parseNum(data.settings.kgPerUnit)
  const kgHint = (v: ExerciseInput) => {
    const w = parseNum(v.weight)
    if (v.unit !== 'un' || !(kgPerUnit > 0) || v.weight.trim() === '' || !(w >= 0)) return null
    return `${(w * kgPerUnit).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} Kg`
  }
  const valueOf = (entry: Entry): ExerciseInput => ({ ...prefill(entry), ...session.values[entry.id] })

  const edit = (entry: Entry, patch: Partial<ExerciseInput>) =>
    setData((d) => {
      if (!d.session) return d
      const current = { ...lastInput(d.sessions, entry.exercise), ...d.session.values[entry.id] }
      return {
        ...d,
        session: { ...d.session, values: { ...d.session.values, [entry.id]: { ...current, ...patch } } },
      }
    })

  const exercises = workout.entries
    .map((e) => ({ e, v: valueOf(e) }))
    .filter(({ v }) => isComplete(v))
    .map(({ e, v }) => ({
      // Alternativo marcado e com nome: registra com o nome dele; sem nome, fica no exercício original.
      exercise: (v.alt && v.altName?.trim()) || e.exercise,
      reps: parseNum(v.reps),
      weight: parseNum(v.weight),
      unit: v.unit ?? 'kg',
      double: !!v.double,
    }))

  // Só pergunta ao sair se algo foi mudado em relação ao pré-preenchido.
  const touched = workout.entries.some((e) => {
    const v = valueOf(e)
    const p = prefill(e)
    return (
      v.reps !== p.reps || v.weight !== p.weight || v.unit !== p.unit || !!v.double !== !!p.double || !!v.alt
    )
  })

  const goBack = () => {
    if (!touched || confirm('Sair e descartar o que foi registrado?'))
      setData((d) => ({ ...d, session: null }))
  }

  const openEdit = () => setData((d) => ({ ...d, draft: structuredClone(workout) }))

  const finish = () =>
    setData((d) => ({
      ...d,
      sessions: [
        ...d.sessions,
        { id: session.id, workoutId: workout.id, name: workout.name || 'Treino', date: session.date, exercises },
      ],
      session: null,
    }))

  return (
    <section className="screen">
      <div className="row between">
        <button className="back-btn" onClick={goBack}>
          <BackIcon />
          Voltar
        </button>
        <button className="back-btn" onClick={openEdit}>
          Editar
        </button>
      </div>
      <h1>{workout.name || 'Treino'}</h1>

      {workout.entries.map((entry) => {
        const v = valueOf(entry)
        const unit = v.unit ?? 'kg'
        const double = !!v.double
        const hint = kgHint(v)
        const open = optionsOpen === entry.id
        const label = unitLabel(unit)
        return (
          <div key={entry.id} className="group exercise-group">
            <div className="row between exercise-head">
              <h2>{entry.exercise}</h2>
              <button
                className={`gear${open ? ' active' : ''}`}
                aria-label="Opções do peso"
                aria-expanded={open}
                onClick={() => setOptionsOpen(open ? null : entry.id)}
              >
                <GearIcon />
              </button>
            </div>
            <div className="row set-row">
              <input
                className="input reps-input"
                inputMode="numeric"
                aria-label="Reps"
                data-field={`reps-${entry.id}`}
                {...doneKey}
                {...selectAllOnFocus}
                value={v.reps}
                onChange={(e) => edit(entry, { reps: e.target.value })}
              />
              <span className="times" aria-hidden>
                ×
              </span>
              {/* Caixa com cara de input: o número digitado e, logo ao lado, a medida (e o kg, se for Un). */}
              <div
                className="input weight-box"
                onClick={(e) => e.currentTarget.querySelector('input')?.focus()}
              >
                {/* O span invisível tem o mesmo texto e define a largura: o campo cresce junto com o número. */}
                <span className="autosize" data-value={v.weight}>
                  <input
                    size={1}
                    inputMode="decimal"
                    aria-label={double ? `${label} 2x` : label}
                    aria-description={hint ?? undefined}
                    data-field={`weight-${entry.id}`}
                    {...doneKey}
                    {...selectAllOnFocus}
                    value={v.weight}
                    onChange={(e) => edit(entry, { weight: e.target.value })}
                  />
                </span>
                <span className="weight-suffix" aria-hidden>
                  {label}
                  {double && ' (2x)'}
                </span>
                {/* Em Un: a conversão para kg fica alinhada à direita. */}
                {hint && (
                  <span className="weight-conv" aria-hidden>
                    {hint}
                    {double && ' (2x)'}
                  </span>
                )}
              </div>
            </div>
            {open && (
              <div className="row weight-options">
                <button
                  role="switch"
                  aria-checked={unit === 'un'}
                  aria-label="Medida em unidade"
                  className="unit-switch"
                  onClick={() => edit(entry, { unit: unit === 'kg' ? 'un' : 'kg' })}
                >
                  <span className="thumb" aria-hidden />
                  <span className={unit === 'kg' ? 'on' : ''}>Kg</span>
                  <span className={unit === 'un' ? 'on' : ''}>Un</span>
                </button>
                <button
                  role="checkbox"
                  aria-checked={double}
                  aria-label="Carga em dobro (2x)"
                  className="chip-toggle"
                  onClick={() => edit(entry, { double: !double })}
                >
                  <span>2x</span>
                </button>
                <button
                  role="checkbox"
                  aria-checked={!!v.alt}
                  aria-label="Exercício alternativo"
                  className="chip-toggle"
                  onClick={() => {
                    edit(entry, { alt: !v.alt })
                    // Ao marcar, já foca o campo do nome.
                    if (!v.alt)
                      setTimeout(() => document.querySelector<HTMLInputElement>(`[data-field="alt-${entry.id}"]`)?.focus(), 0)
                  }}
                >
                  <span>
                    <SwapIcon />
                  </span>
                </button>
              </div>
            )}
            {v.alt && (
              <input
                className="input"
                placeholder="Exercício alternativo"
                aria-label="Nome do exercício alternativo"
                data-field={`alt-${entry.id}`}
                {...doneKey}
                value={v.altName ?? ''}
                onChange={(e) => edit(entry, { altName: e.target.value })}
              />
            )}
          </div>
        )
      })}

      <div className="group exercise-group">
        <h2 className="exercise-head">Data</h2>
        <input
          type="date"
          className="input date-input"
          aria-label="Data do treino"
          max={today()}
          value={session.date}
          onChange={(e) => {
            const date = e.target.value
            // O iOS deixa "limpar" a data: nesse caso mantém a anterior.
            if (date) setData((d) => (d.session ? { ...d, session: { ...d.session, date } } : d))
          }}
        />
      </div>

      <div className="actions">
        <button className="btn primary block" onClick={finish} disabled={exercises.length === 0}>
          Finalizar treino
        </button>
      </div>
    </section>
  )
}
