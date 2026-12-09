import type { Data } from '../types'
import { doneKey } from '../ui'
import { BackIcon } from '../icons'

type Props = { data: Data; setData: React.Dispatch<React.SetStateAction<Data>> }

/** Criar/editar um adicional (ex: Dança): só o nome. */
export default function EditExtra({ data, setData }: Props) {
  const draft = data.draft!
  const original = data.workouts.find((w) => w.id === draft.id)
  const name = draft.name?.trim() ?? ''

  const save = () => {
    const saved = { ...draft, name, entries: [] }
    setData((d) => ({
      ...d,
      workouts: original ? d.workouts.map((w) => (w.id === saved.id ? saved : w)) : [...d.workouts, saved],
      draft: null,
    }))
  }

  const unchanged = original ? (original.name ?? '') === (draft.name ?? '') : !name
  const goBack = () => {
    const msg = original ? 'Sair sem salvar as alterações?' : 'Sair e descartar este adicional?'
    if (unchanged || confirm(msg)) setData((d) => ({ ...d, draft: null }))
  }

  const remove = () => {
    if (confirm('Excluir este adicional?'))
      setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== draft.id), draft: null, session: null }))
  }

  return (
    <section className="screen">
      <button className="back-btn" onClick={goBack}>
        <BackIcon />
        Voltar
      </button>
      <h1>{original ? 'Editar adicional' : 'Novo adicional'}</h1>

      <label className="field">
        <span>Nome</span>
        <input
          className="input"
          placeholder="Ex: Dança, Corrida"
          data-field="extra-name"
          {...doneKey}
          value={draft.name ?? ''}
          onChange={(e) => setData((d) => (d.draft ? { ...d, draft: { ...d.draft, name: e.target.value } } : d))}
        />
      </label>

      <div className="actions">
        <button className="btn primary block" onClick={save} disabled={!name}>
          Salvar
        </button>
        {original && (
          <button className="btn ghost block" onClick={remove}>
            Excluir adicional
          </button>
        )}
      </div>
    </section>
  )
}
