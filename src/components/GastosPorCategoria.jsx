import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import CategoryIcon from './CategoryIcon'
import EstadoDeCarga from './EstadoDeCarga'
import { getDetalleDeCategoria, getDistribucion } from '../api/services'
import { money } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// Gasto del mes por categoría, de mayor a menor. Al desplegar una se ven sus productos.
export default function GastosPorCategoria({ mes, recarga }) {
  const { datos: categorias, error } = useCarga(getDistribucion, recarga, mes)
  const [abierta, setAbierta] = useState(null)

  return (
    <div>
      <EstadoDeCarga datos={categorias} error={error} vacio="No hay gastos en este mes." />
      <ul className="space-y-3">
        {categorias?.map((c) => (
          <li key={c.categoriaId} className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
            <button
              onClick={() => setAbierta(abierta === c.categoriaId ? null : c.categoriaId)}
              aria-expanded={abierta === c.categoriaId}
              className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50"
            >
              {/* Flecha a la derecha: plegado. Hacia abajo: desplegado. */}
              <ChevronRight
                size={20}
                aria-hidden="true"
                className={`shrink-0 text-slate-500 transition-transform ${abierta === c.categoriaId ? 'rotate-90' : ''}`}
              />
              <span className="flex min-w-0 flex-1 items-center gap-3">
                <CategoryIcon icono={c.icono} color={c.color} />
                <span className="min-w-0">
                  <span className="block font-medium break-words">{c.nombre}</span>
                  <span className="text-xs text-slate-500">
                    {c.participacion.toLocaleString('es-CO')} % ·{' '}
                    {c.numeroMovimientos === 1 ? '1 gasto' : `${c.numeroMovimientos} gastos`}
                  </span>
                </span>
              </span>
              <span className="font-semibold whitespace-nowrap">{money(c.total)}</span>
            </button>
            {abierta === c.categoriaId && <ProductosDeCategoria categoriaId={c.categoriaId} mes={mes} recarga={recarga} />}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProductosDeCategoria({ categoriaId, mes, recarga }) {
  const { datos: detalle, error } = useCarga(getDetalleDeCategoria, recarga, categoriaId, mes)

  return (
    <div className="border-t border-slate-300 bg-slate-50 px-4 text-sm">
      <EstadoDeCarga datos={detalle?.lineas} error={error} vacio="No hay gastos en esta categoría." />
      <ul className="divide-y divide-slate-200">
        {detalle?.lineas.map((l, i) => (
          <li key={`${l.movimientoId}-${i}`} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{l.fecha} · {l.comercio}</p>
              <p className="break-words">{l.descripcion}</p>
            </div>
            <span className="font-medium whitespace-nowrap text-rose-600">- {money(l.valorTotal)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
