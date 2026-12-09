/** Exercício de um treino (modelo). */
export type Entry = { id: string; exercise: string }

/** Treino cadastrado: nome + exercícios. */
// inactive: não aparece na home nem é recomendado (só na página Treinos, apagado).
// extra: treino "adicional" (ex: Dança): só nome, sem exercícios, fora da rotação.
export type Workout = { id: string; name?: string; date: string; entries: Entry[]; inactive?: boolean; extra?: boolean }

/** Valores sendo preenchidos (texto, enquanto digita). */
/** Medida da carga: kg ou unidade (máquinas que marcam só a placa/posição). */
export type Unit = 'kg' | 'un'

/** double = carga em dobro (2x), ex.: um halter em cada mão. Só vale para kg. */
// alt/altName: fez outro exercício no lugar deste (ex: máquina ocupada); o registro vai com o nome do alternativo.
export type ExerciseInput = { reps: string; weight: string; unit?: Unit; double?: boolean; alt?: boolean; altName?: string }

/** Registro em andamento de um treino: reps e kg por exercício (chave = Entry.id). */
export type SessionDraft = {
  id: string
  workoutId: string
  date: string
  values: Record<string, ExerciseInput>
}

/** Registro finalizado (vai para o Histórico). */
export type Session = {
  id: string
  workoutId: string
  name: string
  date: string
  exercises: { exercise: string; reps: number; weight: number; unit?: Unit; double?: boolean }[]
  // Registro de um adicional: não conta para a rotação.
  extra?: boolean
}

export type Settings = {
  /** Quantos kg vale 1 un (texto, como digitado). */
  kgPerUnit: string
}

export type Data = {
  version: 1
  workouts: Workout[]
  /** Treino sendo criado/editado. */
  draft: Workout | null
  /** Treino sendo registrado (reps e kg). */
  session: SessionDraft | null
  sessions: Session[]
  settings: Settings
}
