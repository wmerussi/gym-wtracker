import { useRef } from 'react'
import { useDragReorder } from '../useDragReorder'
import type { Data } from '../types'
import { today, uid } from '../storage'
import { BackIcon, CheckIcon, ChevronIcon, GripIcon } from '../icons'

type Props = {
  data: Data
  setData: React.Dispatch<React.SetStateAction<Data>>
  onBack: () => void
}

/**
 * Gerenciar treinos: tocar edita (excluir fica dentro da edição), arrastar pela alça muda a ordem
 * e o check à direita ativa/desativa o treino.
 */
export default function ManageWorkouts({ data, setData, onBack }: Props) {
  // Ativar/inativar: o treino vai para o fim da lista (e, portanto, para o fim da sua nova seção).
  const toggleActive = (id: string) =>
    setData((d) => {
      const w = d.workouts.find((x) => x.id === id)
      if (!w) return d
      return { ...d, workouts: [...d.workouts.filter((x) => x.id !== id), { ...w, inactive: !w.inactive }] }
    })

  // Arrastar pelos risquinhos para reordenar (só troca com vizinhos da mesma seção).
  const listRef = useRef<HTMLDivElement>(null)
  const dragProps = useDragReorder(listRef, (a, b) =>
    setData((s) => {
      const list = [...s.workouts]
      const i = list.findIndex((w) => w.id === a)
      const j = list.findIndex((w) => w.id === b)
      ;[list[i], list[j]] = [list[j], list[i]]
      return { ...s, workouts: list }
    }),
  )

  const edit = (id: string) => {
    const w = data.workouts.find((x) => x.id === id)
    if (w) setData((d) => ({ ...d, draft: structuredClone(w) }))
  }
  const create = () =>
    setData((d) => ({
      ...d,
      draft: {
        id: uid(),
        name: '',
        date: today(),
        entries: [{ id: uid(), exercise: '' }],
      },
    }))
  const createExtra = () =>
    setData((d) => ({ ...d, draft: { id: uid(), name: '', date: today(), entries: [], extra: true } }))

  return (
    <section className="screen">
      <button className="back-btn" onClick={onBack}>
        <BackIcon />
        Voltar
      </button>
      <h1>Treinos</h1>

      <div className="manage-sections" ref={listRef}>
        {[
          // add: o "+" no fim da seção cria um item dela (Inativos não tem).
          {
            title: 'Ativos',
            list: data.workouts.filter((w) => !w.inactive && !w.extra),
            add: create,
            addLabel: 'Novo treino',
          },
          {
            title: 'Adicionais',
            list: data.workouts.filter((w) => w.extra),
            add: createExtra,
            addLabel: 'Novo adicional',
          },
          { title: 'Inativos', list: data.workouts.filter((w) => w.inactive && !w.extra) },
        ].map(
          (section) =>
            (section.list.length > 0 || section.add) && (
              <div key={section.title} className="manage-section">
                <h2 className="home-title">{section.title}</h2>
                <div className="card-group">
                  {section.list.map((w) => (
                    <div
                      key={w.id}
                      data-id={w.id}
                      className={`workout-card manage-row${w.inactive ? ' inactive' : ''}`}
                    >
                      <span className="drag-handle" aria-label="Arrastar para mudar a ordem" {...dragProps(w.id)}>
                        <GripIcon />
                      </span>
                      <button className="manage-name" onClick={() => edit(w.id)}>
                        <h2>{w.name || 'Treino'}</h2>
                        {/* Adicionais não têm ativo/inativo: no lugar do check, a setinha. */}
                        {w.extra && <ChevronIcon className="chevron" />}
                      </button>
                      {!w.extra && (
                        <button
                          role="checkbox"
                          aria-checked={!w.inactive}
                          aria-label={`${w.name || 'Treino'} ativo`}
                          className="active-check"
                          onClick={() => toggleActive(w.id)}
                        >
                          <CheckIcon />
                        </button>
                      )}
                    </div>
                  ))}
                  {section.add && (
                    <button className="workout-card add-row" aria-label={section.addLabel} onClick={section.add}>
                      +
                    </button>
                  )}
                </div>
              </div>
            ),
        )}
      </div>
    </section>
  )
}
