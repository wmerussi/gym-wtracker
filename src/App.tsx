import { useEffect, useState } from 'react'
import { load, save } from './storage'
import type { Data } from './types'
import WorkoutTab from './screens/WorkoutTab'
import HistoryScreen from './screens/HistoryScreen'
import ExercisesScreen from './screens/ExercisesScreen'
import { useKeepFieldInView } from './useKeepFieldInView'
import { applyUpdate, useUpdateAvailable } from './useUpdateAvailable'

const TABS = [
  { id: 'workout', label: 'Treino' },
  { id: 'history', label: 'Histórico' },
  { id: 'exercises', label: 'Exercícios' },
] as const

type Tab = (typeof TABS)[number]['id']

export default function App() {
  const [data, setData] = useState<Data>(load)
  const [tab, setTab] = useState<Tab>('workout')
  // Página "Treinos" (gerenciar) aberta: fica aqui para o menu inferior saber.
  const [manageOpen, setManageOpen] = useState(false)
  // Gerenciando ou editando um treino: sem menu inferior.
  const hideTabbar = tab === 'workout' && (manageOpen || !!data.draft)

  useEffect(() => save(data), [data])
  useKeepFieldInView()
  const updateAvailable = useUpdateAvailable()

  return (
    <div className={`app${hideTabbar ? ' no-tabbar' : ''}`}>
      <main className="content">
        {updateAvailable && (
          <div className="update-bar">
            <span>Nova versão disponível</span>
            <button className="btn primary" onClick={applyUpdate}>
              Atualizar
            </button>
          </div>
        )}
        {tab === 'workout' && (
          <WorkoutTab data={data} setData={setData} manageOpen={manageOpen} setManageOpen={setManageOpen} />
        )}
        {tab === 'history' && <HistoryScreen data={data} setData={setData} />}
        {tab === 'exercises' && <ExercisesScreen data={data} />}
      </main>
      {!hideTabbar && (
        <nav className="tabbar">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
