import { useRef } from 'react'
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

  // Arraste em andamento: qual treino e onde o dedo estava na última troca de posição.
  const drag = useRef<{ id: string; startY: number } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const rowOf = (id: string) => listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)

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

  const onPointerDown = (e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id, startY: e.clientY }
    rowOf(id)?.classList.add('dragging')
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const row = rowOf(d.id)
    if (!row) return
    const dy = e.clientY - d.startY
    // Passou da metade do vizinho (na mesma seção): troca de lugar com ele.
    const neighbor = dy > 0 ? row.nextElementSibling : row.previousElementSibling
    if (neighbor instanceof HTMLElement && neighbor.dataset.id && Math.abs(dy) > neighbor.offsetHeight / 2) {
      const otherId = neighbor.dataset.id
      d.startY += (dy > 0 ? 1 : -1) * neighbor.offsetHeight
      setData((s) => {
        const list = [...s.workouts]
        const a = list.findIndex((w) => w.id === d.id)
        const b = list.findIndex((w) => w.id === otherId)
        ;[list[a], list[b]] = [list[b], list[a]]
        return { ...s, workouts: list }
      })
      row.style.transform = `translateY(${e.clientY - d.startY}px)`
      return
    }
    row.style.transform = `translateY(${dy}px)`
  }

  const onPointerUp = () => {
    const d = drag.current
    if (!d) return
    const row = rowOf(d.id)
    if (row) {
      row.style.transform = ''
      row.classList.remove('dragging')
    }
    drag.current = null
  }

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
                      <span
                        className="drag-handle"
                        aria-label="Arrastar para mudar a ordem"
                        onPointerDown={(e) => onPointerDown(e, w.id)}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerUp}
                      >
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
