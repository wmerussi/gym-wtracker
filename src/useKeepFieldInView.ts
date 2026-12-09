import { useEffect } from 'react'

// Ao trocar de app e voltar, o navegador pode rolar a página ou até recarregá-la.
// Guarda qual campo estava em uso e, ao voltar, rola até ele se tiver saído da área visível.
//
// No iPhone, com o teclado aberto, window.innerHeight NÃO diminui; quem diminui é o
// visualViewport. Por isso a área visível é calculada a partir dele.
const KEY = 'gym-wtracker:last-field'
const TABBAR_HEIGHT = 64
const MARGIN = 16

type Saved = { field: string; typing: boolean }

const read = (): Saved | null => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

const write = (s: Saved) => sessionStorage.setItem(KEY, JSON.stringify(s))

const fieldOf = (el: Element | null) =>
  el instanceof HTMLElement ? el.dataset.field ?? null : null

/** Área realmente visível, em coordenadas de getBoundingClientRect. */
function visibleArea() {
  const vv = window.visualViewport
  const top = vv ? vv.offsetTop : 0
  const bottom = vv ? vv.offsetTop + vv.height : window.innerHeight
  // Teclado fechado: a barra de abas fixa cobre o fim da tela.
  return { top, bottom: Math.min(bottom, window.innerHeight - TABBAR_HEIGHT) }
}

/** Altura do teclado vira espaço extra no fim da página, para dar onde rolar. */
function updateKeyboardSpace() {
  const vv = window.visualViewport
  const kb = vv ? Math.max(0, window.innerHeight - vv.height) : 0
  document.documentElement.style.setProperty('--keyboard', `${Math.round(kb)}px`)
}

function restore() {
  const saved = read()
  if (!saved) return
  const el = document.querySelector<HTMLInputElement>(`[data-field="${CSS.escape(saved.field)}"]`)
  if (!el) return
  if (saved.typing && document.activeElement !== el) el.focus({ preventScroll: true })

  updateKeyboardSpace()
  const r = el.getBoundingClientRect()
  const area = visibleArea()
  if (r.top >= area.top + MARGIN && r.bottom <= area.bottom - MARGIN) return

  // Centraliza o campo na área visível.
  const delta = r.top + r.height / 2 - (area.top + area.bottom) / 2
  window.scrollBy({ top: delta })
}

export function useKeepFieldInView() {
  useEffect(() => {
    const timers: number[] = []
    const clearTimers = () => timers.splice(0).forEach(clearTimeout)

    const onFocusIn = (e: FocusEvent) => {
      const field = fieldOf(e.target as Element)
      if (field) write({ field, typing: true })
    }

    const onVisibility = () => {
      clearTimers()
      if (document.visibilityState === 'hidden') {
        const field = fieldOf(document.activeElement)
        const saved = read()
        if (field) write({ field, typing: true })
        else if (saved) write({ ...saved, typing: false })
      } else {
        // O teclado reaparece alguns instantes depois: confere algumas vezes.
        for (const ms of [50, 300, 700, 1200]) timers.push(window.setTimeout(restore, ms))
      }
    }

    const vv = window.visualViewport
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('visibilitychange', onVisibility)
    vv?.addEventListener('resize', updateKeyboardSpace)
    restore() // caso a página tenha sido recarregada
    return () => {
      clearTimers()
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('visibilitychange', onVisibility)
      vv?.removeEventListener('resize', updateKeyboardSpace)
    }
  }, [])
}
