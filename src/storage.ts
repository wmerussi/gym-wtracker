import type { Data, ExerciseInput, Session, Unit, Workout } from './types'

const KEY = 'gym-wtracker:v1'
// Nomes antigos do projeto: lidos para não perder os dados já salvos no aparelho.
const OLD_KEYS = ['gym-w-tracker:v1', 'gym-tracker:v1']

export const emptyData = (): Data => ({
  version: 1,
  workouts: [],
  draft: null,
  session: null,
  sessions: [],
  settings: { kgPerUnit: '' },
})

export function load(): Data {
  try {
    const raw = [KEY, ...OLD_KEYS].map((k) => localStorage.getItem(k)).find((v) => v !== null) ?? null
    return raw ? normalize({ ...emptyData(), ...JSON.parse(raw) }) : emptyData()
  } catch {
    return emptyData()
  }
}

type OldSet = { reps: number; weight: number }

/** Converte dados da versão com séries (sets) para reps/kg únicos por exercício. */
export function normalize(d: Data): Data {
  const session = d.session && d.session.values ? d.session : null
  const sessions = d.sessions.map((s) => ({
    ...s,
    exercises: s.exercises.flatMap((e) => {
      if (typeof e.reps === 'number') return [e]
      const last = (e as unknown as { sets?: OldSet[] }).sets?.at(-1)
      return last ? [{ exercise: e.exercise, reps: last.reps, weight: last.weight }] : []
    }),
  }))
  return { ...d, session, sessions }
}

/** Remove os dados salvos com os nomes antigos do projeto. */
export function clearOldKeys() {
  OLD_KEYS.forEach((k) => localStorage.removeItem(k))
}

export function save(data: Data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function isValidData(x: unknown): x is Data {
  const d = x as Data
  return !!d && Array.isArray(d.workouts)
}

// crypto.randomUUID só existe em contexto seguro (https/localhost); no celular via IP da rede não.
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 10)

export const today = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export const formatDate = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })

/** Nome da medida como aparece na tela: Kg / Un. */
export const unitLabel = (unit: Unit = 'kg') => (unit === 'kg' ? 'Kg' : 'Un')

export const formatResult = (x: { reps: number; weight: number; unit?: Unit; double?: boolean }) =>
  `${x.reps} × ${x.weight} ${unitLabel(x.unit)}${x.double ? ' (2x)' : ''}`

/** Registros mais recentes primeiro (no mesmo dia, o último registrado primeiro). */
export const sortByDate = <T extends { date: string }>(xs: T[]) =>
  [...xs].reverse().sort((a, b) => b.date.localeCompare(a.date))

/** Número digitado no celular, aceitando vírgula. */
export const parseNum = (v: string) => Number(v.replace(',', '.'))

export function sessionsOf(sessions: Session[], exercise: string) {
  const name = exercise.trim().toLowerCase()
  return sortByDate(sessions).flatMap((s) =>
    s.exercises
      .filter((e) => e.exercise.toLowerCase() === name)
      .map((e) => ({ date: s.date, workout: s.name, reps: e.reps, weight: e.weight, unit: e.unit ?? 'kg', double: !!e.double })),
  )
}

export function exerciseNames(workouts: Workout[]) {
  const map = new Map<string, string>()
  for (const w of workouts) for (const e of w.entries) map.set(e.exercise.toLowerCase(), e.exercise)
  return [...map.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}


/** Último registro do exercício, no formato dos campos (para pré-preencher). */
export function lastInput(sessions: Session[], exercise: string): ExerciseInput {
  const last = sessionsOf(sessions, exercise)[0]
  if (!last) return { reps: '', weight: '', unit: 'kg', double: false }
  return {
    reps: String(last.reps),
    weight: String(last.weight).replace('.', ','),
    unit: last.unit,
    double: last.double,
  }
}
