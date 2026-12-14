import { Link } from 'react-router-dom'
import EstadoDeCarga from './EstadoDeCarga'
import GastoFrenteAPresupuesto from './GastoFrenteAPresupuesto'
import IngresosYGastos from './IngresosYGastos'
import StatCard from './StatCard'
import { getResumenDelMes } from '../api/services'
import { mesActual, mesAnterior, nombreDelMes } from '../utils/fechas'
import { money, percent, textoDeAhorro } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// Seguimiento de un mes: cuánto presupuesto se ha usado y qué categorías necesitan atención.
export default function ResumenDelMes({ mes }) {
  const carga = useCarga(getResumenDelMes, 0, mes)
  // Al cambiar de mes, lo anterior no se muestra mientras llega la respuesta.
  const datos = carga.datos?.mes === mes ? carga.datos : null
  return datos ? <Resumen {...datos} /> : <EstadoDeCarga datos={null} error={carga.error} />
}

// Compara el gasto con el del mes anterior. variacion es un porcentaje, o null si no hay con qué comparar.
function textoDeVariacion(variacion, mes) {
  const anterior = nombreDelMes(mesAnterior(mes))
  if (variacion === null) return `Sin gastos en ${anterior} para comparar`
  const cambio = `${Math.abs(variacion).toLocaleString('es-CO', { maximumFractionDigits: 0 })} % ${variacion > 0 ? 'más' : 'menos'}`
  return `${cambio} que en ${anterior}${mes === mesActual() ? ' (mes en curso)' : ''}`
}

function Resumen({ mes, resumen, meses, variacion, ejecucion, categorias }) {
  const { totalPlanificado, totalEjecutadoPresupuestado } = ejecucion
  const hayPresupuesto = totalPlanificado > 0
  const superado = totalEjecutadoPresupuestado > totalPlanificado

  return (
    <>
      {resumen.sinDatos && (
        <p className="mb-4 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">No hay movimientos registrados en este mes.</p>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Presupuesto usado"
          value={hayPresupuesto ? percent(totalEjecutadoPresupuestado / totalPlanificado) : 'Sin definir'}
          tone={superado ? 'red' : 'slate'}
          detail={hayPresupuesto ? `${money(totalEjecutadoPresupuestado)} de ${money(totalPlanificado)}` : 'No hay límites en este mes'}
        />
        <StatCard title="Gastos del mes" value={money(resumen.gastos)} detail={textoDeVariacion(variacion, mes)} />
        <StatCard title="Ingresos del mes" value={money(resumen.ingresos)} />
        <StatCard
          title="Balance del mes"
          value={money(resumen.balance)}
          tone={resumen.balance < 0 ? 'red' : 'green'}
          detail={textoDeAhorro(resumen)}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-3 font-semibold">Gasto frente a presupuesto por categoría</h3>
          {categorias.length > 0 ? (
            <GastoFrenteAPresupuesto categorias={categorias} />
          ) : (
            <p className="text-sm text-slate-500">No hay gastos en este mes.</p>
          )}
        </section>

        <RequiereAtencion ejecucion={ejecucion} hayPresupuesto={hayPresupuesto} />

        <section className="rounded-xl bg-white p-5 shadow-sm lg:col-span-3">
          <h3 className="mb-4 font-semibold">Ingresos y gastos de los últimos {meses.length} meses</h3>
          {meses.some((m) => !m.sinRegistros) ? (
            <IngresosYGastos meses={meses} />
          ) : (
            <p className="text-sm text-slate-500">No hay movimientos en estos meses.</p>
          )}
        </section>
      </div>
    </>
  )
}

// Presupuestos excedidos o cerca del límite, y gasto que no tiene presupuesto.
// El backend los envía ordenados de mayor a menor porcentaje usado.
function RequiereAtencion({ ejecucion, hayPresupuesto }) {
  const alertas = ejecucion.categorias.filter((c) => c.estado !== 'OK')
  const { gastoNoPresupuestado } = ejecucion

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h3 className="mb-3 font-semibold">Requiere atención</h3>

      {alertas.length === 0 && (
        <p className="text-sm text-slate-500">
          {hayPresupuesto ? 'Ninguna categoría está cerca de su límite.' : 'Define límites para saber si te estás pasando.'}
        </p>
      )}

      <ul className="divide-y divide-slate-100 text-sm">
        {alertas.map((c) => (
          <li key={c.categoriaId} className="py-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 font-medium break-words">{c.nombre}</span>
              <span className="whitespace-nowrap text-slate-600">{c.porcentaje.toLocaleString('es-CO', { maximumFractionDigits: 0 })} %</span>
            </div>
            <p className={`text-xs ${c.estado === 'EXCEDIDO' ? 'text-rose-700' : 'text-amber-700'}`}>
              {c.estado === 'EXCEDIDO' ? `Excedido por ${money(-c.disponible)}` : `Cerca del límite: quedan ${money(c.disponible)}`}
            </p>
          </li>
        ))}
      </ul>

      {gastoNoPresupuestado > 0 && (
        <p className="mt-3 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
          <strong>{money(gastoNoPresupuestado)}</strong> en categorías sin presupuesto.
        </p>
      )}

      <p className="mt-4">
        <Link to="/presupuestos" className="text-sm text-emerald-700 hover:underline">{hayPresupuesto ? 'Ver presupuestos' : 'Crear presupuestos'}</Link>
      </p>
    </section>
  )
}
