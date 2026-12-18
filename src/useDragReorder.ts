import { useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'

/** Distância da borda da tela (px) em que o arraste começa a rolar a página. */
const EDGE = 80
/** Velocidade máxima da rolagem automática (px por quadro). */
const MAX_SPEED = 14

/**
 * Arrastar para reordenar uma lista pelos risquinhos (≡).
 * Cada item da lista precisa de `data-id`. Ao passar da metade do vizinho (que também tenha `data-id`),
 * chama `swap(id, vizinho)`. Perto do topo ou do fim da tela, rola a página suavemente.
 */
export function useDragReorder(listRef: React.RefObject<HTMLElement | null>, swap: (a: string, b: string) => void) {
  // startY em coordenadas da página (clientY + scrollY), para continuar certo enquanto rola.
  const drag = useRef<{ id: string; startY: number; clientY: number; frame: number } | null>(null)
  const swapRef = useRef(swap)
  swapRef.current = swap

  const rowOf = (id: string) => listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)

  const update = () => {
    const d = drag.current
    if (!d) return
    const row = rowOf(d.id)
    if (!row) return
    const y = d.clientY + window.scrollY
    const dy = y - d.startY
    const neighbor = dy > 0 ? row.nextElementSibling : row.previousElementSibling
    if (neighbor instanceof HTMLElement && neighbor.dataset.id && Math.abs(dy) > neighbor.offsetHeight / 2) {
      const gap = parseFloat(getComputedStyle(row.parentElement!).rowGap) || 0
      d.startY += (dy > 0 ? 1 : -1) * (neighbor.offsetHeight + gap)
      // Aplica a troca já, para calcular a posição com a lista nova (senão o item treme por um quadro).
      const other = neighbor.dataset.id
      flushSync(() => swapRef.current(d.id, other))
    }
    // Não deixa o item sair da lista (senão a página cresce e a rolagem não para).
    const items = [...row.parentElement!.children].filter((el) => el instanceof HTMLElement && el.dataset.id)
    const first = items[0] as HTMLElement
    const last = items[items.length - 1] as HTMLElement
    const offset = Math.min(Math.max(y - d.startY, first.offsetTop - row.offsetTop), last.offsetTop - row.offsetTop)
    row.style.transform = `translateY(${offset}px)`
  }

  // Rolagem automática: a cada quadro, se o dedo está perto da borda da área visível, rola a página.
  const tick = () => {
    const d = drag.current
    if (!d) return
    const vv = window.visualViewport
    const top = vv ? vv.offsetTop : 0
    const bottom = top + (vv ? vv.height : window.innerHeight)
    let speed = 0
    if (d.clientY < top + EDGE) speed = -MAX_SPEED * Math.min(1, (top + EDGE - d.clientY) / EDGE)
    else if (d.clientY > bottom - EDGE) speed = MAX_SPEED * Math.min(1, (d.clientY - (bottom - EDGE)) / EDGE)
    if (speed) {
      const before = window.scrollY
      window.scrollBy(0, speed)
      if (window.scrollY !== before) update()
    }
    d.frame = requestAnimationFrame(tick)
  }

  const move = (e: PointerEvent) => {
    if (!drag.current) return
    drag.current.clientY = e.clientY
    update()
  }

  const end = () => {
    const d = drag.current
    if (!d) return
    cancelAnimationFrame(d.frame)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
    const row = rowOf(d.id)
    if (row) {
      row.style.transform = ''
      row.classList.remove('dragging')
    }
    drag.current = null
  }

  useEffect(() => end, [])

  /** Props para o elemento dos risquinhos de um item. */
  return (id: string) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault() // não seleciona texto ao arrastar
      end()
      drag.current = { id, startY: e.clientY + window.scrollY, clientY: e.clientY, frame: 0 }
      rowOf(id)?.classList.add('dragging')
      // Ouve na janela: ao reordenar, o React move o item no DOM e o elemento perderia o toque.
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
      drag.current.frame = requestAnimationFrame(tick)
    },
  })
}
