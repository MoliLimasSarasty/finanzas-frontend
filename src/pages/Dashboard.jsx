import { useState } from 'react'
import ResumenDelAnio from '../components/ResumenDelAnio'
import ResumenDelMes from '../components/ResumenDelMes'
import Selector from '../components/Selector'
import { anioActual, mesActual, nombreDelMes } from '../utils/fechas'

const PERIODOS = [
  { valor: 'mes', texto: 'Mes' },
  { valor: 'anio', texto: 'Año' },
]

// Del año actual hacia atrás: el backend admite movimientos de hasta diez años.
const ANIOS = Array.from({ length: 11 }, (_, i) => anioActual() - i)

const controlClass = 'rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-emerald-500 focus:outline-none'

export default function Dashboard() {
  const [periodo, setPeriodo] = useState('mes')
  const [mes, setMes] = useState(mesActual())
  const [anio, setAnio] = useState(anioActual())
  const esMes = periodo === 'mes'

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Resumen de {esMes ? nombreDelMes(mes) : anio}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Selector opciones={PERIODOS} valor={periodo} onChange={setPeriodo} />
          {esMes ? (
            <input
              type="month"
              value={mes}
              max={mesActual()}
              onChange={(e) => e.target.value && setMes(e.target.value)}
              aria-label="Mes"
              className={controlClass}
            />
          ) : (
            <select value={anio} onChange={(e) => setAnio(Number(e.target.value))} aria-label="Año" className={controlClass}>
              {ANIOS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {esMes ? <ResumenDelMes mes={mes} /> : <ResumenDelAnio anio={anio} />}
    </div>
  )
}
