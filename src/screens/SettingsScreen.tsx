import { useRef } from 'react'
import type { Data } from '../types'
import { clearOldKeys, emptyData, isValidData, normalize, today } from '../storage'
import { doneKey } from '../ui'
import { BackIcon } from '../icons'

type Props = {
  data: Data
  setData: React.Dispatch<React.SetStateAction<Data>>
  onBack: () => void
}

/** Configurações do app. */
export default function SettingsScreen({ data, setData, onBack }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `gym-wtracker-${today()}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importData = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text())
      if (!isValidData(parsed)) throw new Error()
      if (confirm('Importar este backup? Os dados atuais serão substituídos.'))
        setData(normalize({ ...emptyData(), ...parsed }))
    } catch {
      alert('Arquivo inválido.')
    }
  }

  const deleteAll = () => {
    if (!confirm('Apagar todos os dados? Treinos, histórico e configurações serão apagados. Isso não pode ser desfeito.'))
      return
    clearOldKeys()
    setData(emptyData())
  }

  return (
    <section className="screen">
      <button className="back-btn" onClick={onBack}>
        <BackIcon />
        Voltar
      </button>
      <h1>Configurações</h1>

      <h2 className="section-title">Unidade</h2>
      <div className="group">
        <label className="field">
          <input
            className="input"
            inputMode="decimal"
            placeholder="Ex: 5"
            data-field="settings-kg-per-unit"
            {...doneKey}
            value={data.settings.kgPerUnit}
            onChange={(e) =>
              setData((d) => ({ ...d, settings: { ...d.settings, kgPerUnit: e.target.value } }))
            }
          />
          <span>Quantos Kg tem cada Un</span>
        </label>
      </div>

      <h2 className="section-title">Dados</h2>
      <div className="group">
        <p className="muted small">
          Os dados são armazenados somente neste aparelho. Exporte um backup com frequência para não
          perder seu histórico e use Importar para restaurá-lo em outro aparelho.
        </p>
        <div className="row">
          <button className="btn grow" onClick={exportData}>
            Exportar
          </button>
          <button className="btn grow" onClick={() => fileRef.current?.click()}>
            Importar
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) importData(f)
              e.target.value = ''
            }}
          />
        </div>
        <button className="btn danger" onClick={deleteAll}>
          Apagar todos os dados
        </button>
      </div>
    </section>
  )
}
