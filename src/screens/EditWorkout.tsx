import { useRef, useState } from 'react'
import { useDragReorder } from '../useDragReorder'
import type { Data, Workout } from '../types'
import { exerciseNames, uid } from '../storage'
import { doneKey } from '../ui'
import { BackIcon, GripIcon } from '../icons'

type Props = { data: Data; setData: React.Dispatch<React.SetStateAction<Data>> }

/** Formulário de criar/editar treino (nome + exercícios). */
export default function EditWorkout({ data, setData }: Props) {
  const draft = data.draft!
  const [focusId, setFocusId] = useState<string | null>(null)

  const updateDraft = (fn: (w: Workout) => Workout) => setData((d) => (d.draft ? { ...d, draft: fn(d.draft) } : d))

  // Treino já cadastrado aberto para edição?
  const original = data.workouts.find((w) => w.id === draft.id)

  const addEntry = () => {
    const id = uid()
    updateDraft((w) => ({ ...w, entries: [...w.entries, { id, exercise: '' }] }))
    setFocusId(id)
  }

  const renameEntry = (id: string, exercise: string) =>
    updateDraft((w) => ({ ...w, entries: w.entries.map((e) => (e.id === id ? { ...e, exercise } : e)) }))

  const removeEntry = (id: string) => updateDraft((w) => ({ ...w, entries: w.entries.filter((e) => e.id !== id) }))

  // Arrastar pelos risquinhos para reordenar os exercícios.
  const listRef = useRef<HTMLUListElement>(null)
  const dragProps = useDragReorder(listRef, (a, b) =>
    updateDraft((w) => {
      const list = [...w.entries]
      const i = list.findIndex((x) => x.id === a)
      const j = list.findIndex((x) => x.id === b)
      ;[list[i], list[j]] = [list[j], list[i]]
      return { ...w, entries: list }
    }),
  )

  const finish = () => {
    const name = draft.name?.trim() || 'Treino'
    const entries = draft.entries.map((e) => ({ ...e, exercise: e.exercise.trim() })).filter((e) => e.exercise)
    const saved = { ...draft, name, entries }
    setData((d) => ({
      ...d,
      workouts: original ? d.workouts.map((w) => (w.id === saved.id ? saved : w)) : [...d.workouts, saved],
      draft: null,
    }))
  }

  const canSave = draft.entries.some((e) => e.exercise.trim())

  const unchanged = original ? JSON.stringify(original) === JSON.stringify(draft) : !draft.name?.trim() && !canSave

  const goBack = () => {
    const msg = original ? 'Sair sem salvar as alterações?' : 'Sair e descartar este treino?'
    if (unchanged || confirm(msg)) setData((d) => ({ ...d, draft: null }))
  }

  const remove = () => {
    if (confirm('Excluir este treino?'))
      setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== draft.id), draft: null, session: null }))
  }

  return (
    <section className="screen">
      <button className="back-btn" onClick={goBack}>
        <BackIcon />
        Voltar
      </button>
      <h1>{original ? 'Editar treino' : 'Novo treino'}</h1>

      <div className="card">
        <label className="field">
          <span>Nome do treino</span>
          <input
            className="input"
            placeholder="Ex: Treino A, Peito e tríceps"
            data-field="workout-name"
            {...doneKey}
            value={draft.name ?? ''}
            onChange={(e) => updateDraft((w) => ({ ...w, name: e.target.value }))}
          />
        </label>
      </div>

      <h2 className="section-title">Exercícios</h2>

      <ul className="card exercise-list" ref={listRef}>
        {draft.entries.map((entry) => (
          <li key={entry.id} data-id={entry.id} className="exercise-row">
            <span
              className="drag-handle exercise-handle"
              aria-label="Arrastar para mudar a ordem"
              {...dragProps(entry.id)}
            >
              <GripIcon />
            </span>
            <div className="input-wrap">
              <input
                className="input"
                list="exercise-names"
                data-field={`exercise-${entry.id}`}
                {...doneKey}
                value={entry.exercise}
                placeholder="Nome do exercício"
                autoFocus={entry.id === focusId}
                onChange={(e) => renameEntry(entry.id, e.target.value)}
              />
              <button className="icon-btn inside" aria-label="Remover exercício" onClick={() => removeEntry(entry.id)}>
                ✕
              </button>
            </div>
          </li>
        ))}
        <li>
          <button className="btn block-sm" onClick={addEntry} aria-label="Adicionar exercício">
            +
          </button>
        </li>
      </ul>
      <datalist id="exercise-names">
        {exerciseNames(data.workouts).map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <div className="actions">
        <button className="btn primary block" onClick={finish} disabled={!canSave}>
          Salvar treino
        </button>
        {original && (
          <button className="btn ghost block" onClick={remove}>
            Excluir treino
          </button>
        )}
      </div>
    </section>
  )
}
