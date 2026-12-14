import { useState } from 'react'
import EstadoDeCarga from './EstadoDeCarga'
import FilaDeCategoria from './FilaDeCategoria'
import { getDistribucion } from '../api/services'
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
          <FilaDeCategoria
            key={c.categoriaId}
            categoriaId={c.categoriaId}
            nombre={c.nombre}
            icono={c.icono}
            color={c.color}
            detalle={`${c.participacion.toLocaleString('es-CO')} % · ${c.numeroMovimientos === 1 ? '1 gasto' : `${c.numeroMovimientos} gastos`}`}
            valor={money(c.total)}
            mes={mes}
            recarga={recarga}
            abierta={abierta === c.categoriaId}
            onAlternar={setAbierta}
          />
        ))}
      </ul>
    </div>
  )
}
