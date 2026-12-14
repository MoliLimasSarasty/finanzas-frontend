import { Link } from 'react-router-dom'
import CategoryIcon from './CategoryIcon'
import { money } from '../utils/format'

const MAXIMO_DE_FILAS = 8

// Texto que acompaña a cada barra, para que el estado no dependa solo del color.
function situacion({ total, limite }) {
  if (limite === null) return 'Sin presupuesto'
  if (total > limite) return `Excedido por ${money(total - limite)}`
  return `Quedan ${money(limite - total)}`
}

// Gasto de cada categoría, de mayor a menor, con la marca de su límite.
// Todas las barras usan la misma escala, así que se pueden comparar entre sí.
export default function GastoFrenteAPresupuesto({ categorias }) {
  const visibles = categorias.slice(0, MAXIMO_DE_FILAS)
  const ocultas = categorias.length - visibles.length
  const maximo = Math.max(...visibles.map((c) => Math.max(c.total, c.limite ?? 0)))
  const ancho = (valor) => `${(valor / maximo) * 100}%`

  return (
    <>
      <ul className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-emerald-400" /> Dentro del límite</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-rose-300" /> Por encima del límite</li>
        <li className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-sm bg-slate-400" /> Sin presupuesto</li>
        <li className="flex items-center gap-1.5"><span className="h-3.5 w-0.5 bg-slate-800" /> Límite</li>
      </ul>

      <ul className="space-y-4">
        {visibles.map((c) => {
          const dentro = c.limite === null ? c.total : Math.min(c.total, c.limite)
          const exceso = c.total - dentro
          return (
            <li key={c.categoriaId} className="flex items-center gap-3">
              <CategoryIcon icono={c.icono} color={c.color} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className="min-w-0 font-medium break-words">{c.nombre}</span>
                  <span>
                    <span className="font-semibold">{money(c.total)}</span>
                    {c.limite !== null && <span className="text-slate-500"> de {money(c.limite)}</span>}
                  </span>
                </div>
                <div aria-hidden="true" className="relative my-1.5 h-2.5">
                  <div className="flex h-full gap-0.5">
                    <div className={`h-full rounded-r ${c.limite === null ? 'bg-slate-400' : 'bg-emerald-400'}`} style={{ width: ancho(dentro) }} />
                    {exceso > 0 && <div className="h-full rounded-r bg-rose-300" style={{ width: ancho(exceso) }} />}
                  </div>
                  {c.limite !== null && (
                    <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-slate-800" style={{ left: ancho(c.limite) }} />
                  )}
                </div>
                <p className="text-xs text-slate-500">{situacion(c)}</p>
              </div>
            </li>
          )
        })}
      </ul>

      {ocultas > 0 && (
        <p className="mt-4 text-sm text-slate-500">
          Y {ocultas === 1 ? '1 categoría más' : `${ocultas} categorías más`} con menos gasto.{' '}
          <Link to="/movimientos" className="text-emerald-700 hover:underline">Ver gastos</Link>
        </p>
      )}
    </>
  )
}
