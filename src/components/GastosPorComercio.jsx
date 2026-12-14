import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import EstadoDeCarga from './EstadoDeCarga'
import { getComerciosDelMes, getGastosDeComercio } from '../api/services'
import { money } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// Comercios con compras en el mes. Al desplegar uno se ven sus gastos.
export default function GastosPorComercio({ mes, recarga, nombreDeCategoria, onEditar, onEliminar }) {
  const { datos: comercios, error } = useCarga(getComerciosDelMes, recarga, mes)
  const [abierto, setAbierto] = useState(null)

  return (
    <div>
      <EstadoDeCarga datos={comercios} error={error} vacio="No hay gastos en este mes." />
      <ul className="space-y-3">
        {comercios?.map((c) => (
          <li key={c.id} className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
            <button
              onClick={() => setAbierto(abierto === c.id ? null : c.id)}
              aria-expanded={abierto === c.id}
              className="flex w-full items-center gap-3 p-4 text-left hover:bg-slate-50"
            >
              {/* Flecha a la derecha: plegado. Hacia abajo: desplegado. */}
              <ChevronRight
                size={20}
                aria-hidden="true"
                className={`shrink-0 text-slate-500 transition-transform ${abierto === c.id ? 'rotate-90' : ''}`}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium break-words">{c.nombre}</span>
                <span className="text-xs text-slate-500">
                  {c.numeroMovimientos === 1 ? '1 compra' : `${c.numeroMovimientos} compras`}
                </span>
              </span>
              <span className="font-semibold whitespace-nowrap">{money(c.totalMes)}</span>
            </button>
            {abierto === c.id && (
              <GastosDelComercio
                comercioId={c.id}
                mes={mes}
                recarga={recarga}
                nombreDeCategoria={nombreDeCategoria}
                onEditar={onEditar}
                onEliminar={onEliminar}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function GastosDelComercio({ comercioId, mes, recarga, nombreDeCategoria, onEditar, onEliminar }) {
  const { datos: gastos, error } = useCarga(getGastosDeComercio, recarga, comercioId, mes)

  return (
    <div className="border-t border-slate-300 bg-slate-50 px-4 text-sm">
      <EstadoDeCarga datos={gastos} error={error} vacio="No hay gastos en este comercio." />
      <ul className="divide-y divide-slate-200">
        {gastos?.map((g) => (
          <li key={g.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-500">{g.fecha}</p>
              {g.lineas.map((l) => (
                <p key={l.id} className="break-words">
                  {l.descripcion} <span className="text-slate-500">· {nombreDeCategoria(l.categoriaId)}</span>
                  {g.lineas.length > 1 && <span className="text-slate-500"> · {money(l.valorTotal)}</span>}
                </p>
              ))}
            </div>
            <div className="flex gap-3 whitespace-nowrap">
              <span className="font-medium text-rose-600">- {money(g.importe)}</span>
              <button onClick={() => onEditar(g)} className="text-emerald-700 hover:underline">Editar</button>
              <button onClick={() => onEliminar(g)} className="text-rose-600 hover:underline">Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
