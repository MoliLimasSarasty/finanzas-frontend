import EstadoDeCarga from './EstadoDeCarga'
import { getIngresos } from '../api/services'
import { money } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// Ingresos del mes, del más reciente al más antiguo.
export default function Ingresos({ mes, recarga, nombreDeCategoria, onEditar, onEliminar }) {
  const { datos: ingresos, error } = useCarga(getIngresos, recarga, mes)

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <EstadoDeCarga datos={ingresos} error={error} vacio="No hay ingresos en este mes." />
      {ingresos?.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Fecha</th>
              <th className="p-3">Descripción</th>
              <th className="p-3">Categoría</th>
              <th className="p-3 text-right">Monto</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {ingresos.map((m) => (
              <tr key={m.id} className="border-t border-slate-100">
                <td className="p-3 whitespace-nowrap">{m.fecha}</td>
                <td className="p-3">{m.descripcion}</td>
                <td className="p-3">{nombreDeCategoria(m.categoriaId)}</td>
                <td className="p-3 text-right font-medium whitespace-nowrap text-emerald-600">+ {money(m.importe)}</td>
                <td className="p-3 text-right whitespace-nowrap">
                  <button onClick={() => onEditar(m)} className="mr-3 text-emerald-700 hover:underline">Editar</button>
                  <button onClick={() => onEliminar(m)} className="text-rose-600 hover:underline">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
