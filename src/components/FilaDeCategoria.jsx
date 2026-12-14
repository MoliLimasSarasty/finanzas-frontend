import { ChevronRight } from 'lucide-react'
import CategoryIcon from './CategoryIcon'
import EstadoDeCarga from './EstadoDeCarga'
import { getDetalleDeCategoria } from '../api/services'
import { money } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// Fila desplegable de una categoría. Al abrirla se ven sus productos del mes.
// "children" es opcional: va debajo del nombre y siempre está visible.
export default function FilaDeCategoria({
  categoriaId, nombre, icono, color, detalle, valor, mes, recarga, abierta, onAlternar, children,
}) {
  return (
    <li className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <button
        onClick={() => onAlternar(abierta ? null : categoriaId)}
        aria-expanded={abierta}
        className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50"
      >
        {/* Flecha a la derecha: plegado. Hacia abajo: desplegado. */}
        <ChevronRight
          size={20}
          aria-hidden="true"
          className={`shrink-0 text-slate-500 transition-transform ${abierta ? 'rotate-90' : ''}`}
        />
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <CategoryIcon icono={icono} color={color} />
          <span className="min-w-0">
            <span className="block font-medium break-words">{nombre}</span>
            <span className="text-xs text-slate-500">{detalle}</span>
          </span>
        </span>
        <span className="text-right font-semibold">{valor}</span>
      </button>
      {children}
      {abierta && <ProductosDeCategoria categoriaId={categoriaId} mes={mes} recarga={recarga} />}
    </li>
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
