import EstadoDeCarga from './EstadoDeCarga'
import { getProductosDelMes } from '../api/services'
import { money } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// Productos comprados en el mes, del más reciente al más antiguo.
export default function GastosPorProducto({ mes, recarga, nombreDeCategoria }) {
  const { datos: productos, error } = useCarga(getProductosDelMes, recarga, mes)

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <EstadoDeCarga datos={productos} error={error} vacio="No hay gastos en este mes." />
      {productos?.length > 0 && (
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="p-3">Fecha</th>
              <th className="p-3">Producto</th>
              <th className="p-3">Comercio</th>
              <th className="p-3">Categoría</th>
              <th className="p-3 text-right">Monto</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="p-3 whitespace-nowrap">{p.fecha}</td>
                <td className="p-3">{p.descripcion}</td>
                <td className="p-3">{p.comercio}</td>
                <td className="p-3">{nombreDeCategoria(p.categoriaId)}</td>
                <td className="p-3 text-right font-medium whitespace-nowrap text-rose-600">- {money(p.valorTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
