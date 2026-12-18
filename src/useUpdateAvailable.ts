import { useEffect, useState } from 'react'

/** Nome do JS do app (muda a cada build, ex.: assets/index-D6-mJgUd.js). */
const bundleOf = (html: string) => html.match(/assets\/index-[\w-]+\.js/)?.[0]

/**
 * Verifica se há uma versão nova publicada: busca o index.html direto do servidor (sem cache)
 * e compara o JS dele com o que está rodando. Checa ao abrir e ao voltar para o app.
 */
export function useUpdateAvailable() {
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    if (!import.meta.env.PROD) return
    const current = bundleOf(document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src ?? '')
    if (!current) return

    const check = () =>
      fetch('./index.html', { cache: 'no-store' })
        .then((r) => (r.ok ? r.text() : ''))
        .then((html) => {
          const latest = bundleOf(html)
          if (latest && latest !== current) setAvailable(true)
        })
        .catch(() => {}) // offline: tenta de novo depois

    check()
    const onVisible = () => document.visibilityState === 'visible' && check()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  return available
}

/** Apaga o cache do modo offline e recarrega, para abrir já a versão nova. */
export async function applyUpdate() {
  if ('caches' in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)))
  location.reload()
}
