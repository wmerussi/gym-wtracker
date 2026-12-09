import { useState } from 'react'
import type { Data, Workout } from '../types'
import { sortByDate, today, uid } from '../storage'
import EditWorkout from './EditWorkout'
import SessionScreen from './SessionScreen'
import SettingsScreen from './SettingsScreen'
import ManageWorkouts from './ManageWorkouts'
import EditExtra from './EditExtra'
import ExtraSession from './ExtraSession'
import { ChevronIcon, GearIcon, PersonIcon } from '../icons'
import Calendar from '../Calendar'

type Props = {
  data: Data
  setData: React.Dispatch<React.SetStateAction<Data>>
  manageOpen: boolean
  setManageOpen: (open: boolean) => void
}

/** Aba Treino: home → registrar treino → editar treino; home → gerenciar treinos; home → configurações. */
export default function WorkoutTab({ data, setData, manageOpen, setManageOpen }: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false)

  if (data.draft?.extra) return <EditExtra data={data} setData={setData} />
  if (data.draft) return <EditWorkout data={data} setData={setData} />
  const sessionWorkout = data.session && data.workouts.find((w) => w.id === data.session!.workoutId)
  if (sessionWorkout?.extra) return <ExtraSession data={data} setData={setData} workout={sessionWorkout} />
  if (sessionWorkout) return <SessionScreen data={data} setData={setData} workout={sessionWorkout} />
  if (settingsOpen) return <SettingsScreen data={data} setData={setData} onBack={() => setSettingsOpen(false)} />
  if (manageOpen) return <ManageWorkouts data={data} setData={setData} onBack={() => setManageOpen(false)} />

  const open = (workoutId: string) =>
    setData((d) => ({ ...d, session: { id: uid(), workoutId, date: today(), values: {} } }))

  // Recomendado: o treino seguinte ao último feito, na ordem da lista (depois do último, volta ao primeiro).
  // Treinos inativos ficam de fora: pula para o próximo ativo. Adicionais nunca contam.
  const inRotation = (w: Workout) => !w.inactive && !w.extra
  const last = sortByDate(data.sessions).find(
    (s) => !s.extra && data.workouts.some((w) => w.id === s.workoutId && !w.extra),
  )
  const lastIndex = last ? data.workouts.findIndex((w) => w.id === last.workoutId) : -1
  const n = data.workouts.length
  const recommended = Array.from({ length: n }, (_, i) => data.workouts[(lastIndex + 1 + i) % n]).find(inRotation)
  const active = data.workouts.filter(inRotation)
  const extras = data.workouts.filter((w) => w.extra)
  const card = (w: Workout) => (
    <button key={w.id} className="workout-card" onClick={() => open(w.id)}>
      <h2>{w.name || 'Treino'}</h2>
      <ChevronIcon className="chevron" />
    </button>
  )

  return (
    <section className="screen">
      <div className="row between">
        <h1 className="brand">Gym wTracker</h1>
        <button className="gear gear-lg" aria-label="Configurações" onClick={() => setSettingsOpen(true)}>
          <PersonIcon />
        </button>
      </div>
      {/* Próximo treino em destaque. */}
      {recommended && (
        <button className="card workout-card next-card" onClick={() => open(recommended.id)}>
          <div className="next-text">
            <span className="next-label">Próximo treino</span>
            <h2>{recommended.name || 'Treino'}</h2>
          </div>
          <ChevronIcon className="chevron" />
        </button>
      )}
      <div className="row between home-head">
        <h2 className="home-title">Treinos</h2>
        <button className="gear gear-md" aria-label="Gerenciar treinos" onClick={() => setManageOpen(true)}>
          <GearIcon />
        </button>
      </div>
      {/* Todos os treinos (inclusive o próximo) agrupados num bloco só, estilo lista do iOS. */}
      {active.length > 0 && <div className="card-group">{active.map(card)}</div>}
      {data.workouts.filter((w) => !w.extra).length === 0 && (
        <button
          className="btn block"
          onClick={() =>
            setData((d) => ({
              ...d,
              draft: { id: uid(), name: '', date: today(), entries: [{ id: uid(), exercise: '' }] },
            }))
          }
        >
          Criar treino
        </button>
      )}
      {extras.length > 0 && (
        <>
          <h2 className="home-title">Adicionais</h2>
          <div className="card-group">{extras.map(card)}</div>
        </>
      )}
      <h2 className="home-title">Calendário</h2>
      <div className="card calendar-card">
        <Calendar dates={new Set(data.sessions.map((s) => s.date))} />
      </div>
    </section>
  )
}
