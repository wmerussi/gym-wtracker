import type { Data, Workout } from '../types'
import { today } from '../storage'
import { BackIcon } from '../icons'

type Props = { data: Data; setData: React.Dispatch<React.SetStateAction<Data>>; workout: Workout }

/** Registrar um adicional: só a data (sem exercícios, fora da rotação). */
export default function ExtraSession({ data, setData, workout }: Props) {
  const session = data.session!

  const register = () =>
    setData((d) => ({
      ...d,
      sessions: [
        ...d.sessions,
        {
          id: session.id,
          workoutId: workout.id,
          name: workout.name || 'Adicional',
          date: session.date,
          exercises: [],
          extra: true,
        },
      ],
      session: null,
    }))

  return (
    <section className="screen">
      <button className="back-btn" onClick={() => setData((d) => ({ ...d, session: null }))}>
        <BackIcon />
        Voltar
      </button>
      <h1>{workout.name || 'Adicional'}</h1>

      <div className="group exercise-group">
        <h2 className="exercise-head">Data</h2>
        <input
          type="date"
          className="input date-input"
          aria-label="Data"
          max={today()}
          value={session.date}
          onChange={(e) => {
            const date = e.target.value
            // O iOS deixa "limpar" a data: nesse caso mantém a anterior.
            if (date) setData((d) => (d.session ? { ...d, session: { ...d.session, date } } : d))
          }}
        />
      </div>

      <div className="actions">
        <button className="btn primary block" onClick={register}>
          Registrar
        </button>
      </div>
    </section>
  )
}
