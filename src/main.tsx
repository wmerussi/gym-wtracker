import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// iOS não permite travar a rotação: com o celular deitado, mostra um aviso por cima do app.
// Usa a orientação do aparelho (não o tamanho da tela), para o teclado não disparar o aviso.
function updateOrientation() {
  const type = screen.orientation?.type
  const landscape = type ? type.startsWith('landscape') : Math.abs(Number((window as { orientation?: number }).orientation ?? 0)) === 90
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600
  document.documentElement.classList.toggle('landscape', phone && landscape)
}
updateOrientation()
screen.orientation?.addEventListener('change', updateOrientation)
window.addEventListener('orientationchange', updateOrientation)
window.addEventListener('resize', updateOrientation)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js')
}
