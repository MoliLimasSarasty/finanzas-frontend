import CategoryIcon from './CategoryIcon'
import EstadoDeCarga from './EstadoDeCarga'
import IngresosYGastos from './IngresosYGastos'
import StatCard from './StatCard'
import { getResumenDelAnio } from '../api/services'
import { nombreDelMes } from '../utils/fechas'
import { money, percent, textoDeAhorro } from '../utils/format'
import { useCarga } from '../utils/useCarga'

const MAXIMO_DE_FILAS = 8

// Balance de un año: cuánto se ahorró, en qué meses se gastó más y en qué categorías.
// No suma los límites mensuales: un mes holgado escondería los excesos de otro. En su lugar
// cuenta en cuántos meses se superó cada límite.
export default function ResumenDelAnio({ anio }) {
  const carga = useCarga(getResumenDelAnio, 0, anio)
  // Al cambiar de año, lo anterior no se muestra mientras llega la respuesta.
  const datos = carga.datos?.anio === anio ? carga.datos : null
  if (!datos) return <EstadoDeCarga datos={null} error={carga.error} />

  const { meses, ingresos, gastos, gastosAnioAnterior, categorias } = datos
  const balance = ingresos - gastos
  const conRegistros = meses.filter((m) => !m.sinRegistros)

  if (conRegistros.length === 0) {
    return <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">No hay movimientos registrados en {anio}.</p>
  }

  const mesDeMayorGasto = conRegistros.reduce((mayor, m) => (m.gastos > mayor.gastos ? m : mayor))

  return (
    <>
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Balance del año"
          value={money(balance)}
          tone={balance < 0 ? 'red' : 'green'}
          detail={textoDeAhorro({ ingresos, balance })}
        />
        <StatCard title="Ingresos del año" value={money(ingresos)} />
        <StatCard title="Gastos del año" value={money(gastos)} detail={textoDeVariacion(gastos, gastosAnioAnterior, anio)} />
        <StatCard
          title="Gasto promedio al mes"
          value={money(gastos / conRegistros.length)}
          detail={gastos > 0 ? `El mayor: ${nombreDelMes(mesDeMayorGasto.mes)}, ${money(mesDeMayorGasto.gastos)}` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <section className="rounded-xl bg-white p-5 shadow-sm lg:col-span-3">
          <h3 className="mb-4 font-semibold">Ingresos y gastos por mes</h3>
          <IngresosYGastos meses={meses} />
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-4 font-semibold">En qué se fue el dinero</h3>
          <GastoPorCategoria categorias={categorias.filter((c) => c.total > 0)} gastos={gastos} numeroDeMeses={conRegistros.length} />
        </section>

        <LimitesSuperados categorias={categorias} anio={anio} />
      </div>
    </>
  )
}

// Compara con los mismos meses del año anterior, para no enfrentar un año en curso con uno completo.
function textoDeVariacion(gastos, anterior, anio) {
  if (anterior === 0) return `Sin gastos en ${anio - 1} para comparar`
  const variacion = (gastos - anterior) / anterior
  return `${percent(Math.abs(variacion))} ${variacion > 0 ? 'más' : 'menos'} que en los mismos meses de ${anio - 1}`
}

// Categorías de mayor a menor gasto, todas en la misma escala.
function GastoPorCategoria({ categorias, gastos, numeroDeMeses }) {
  if (categorias.length === 0) return <p className="text-sm text-slate-500">No hay gastos en este año.</p>

  const visibles = categorias.slice(0, MAXIMO_DE_FILAS)
  const resto = categorias.slice(MAXIMO_DE_FILAS).reduce((suma, c) => suma + c.total, 0)

  return (
    <>
      <ul className="space-y-4">
        {visibles.map((c) => (
          <li key={c.categoriaId} className="flex items-center gap-3">
            <CategoryIcon icono={c.icono} color={c.color} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                <span className="min-w-0 font-medium break-words">{c.nombre}</span>
                <span className="font-semibold">{money(c.total)}</span>
              </div>
              <div aria-hidden="true" className="my-1.5 h-2.5">
                <div className="h-full rounded-r bg-emerald-400" style={{ width: `${(c.total / visibles[0].total) * 100}%` }} />
              </div>
              <p className="text-xs text-slate-500">
                {percent(c.total / gastos)} del gasto · {money(c.total / numeroDeMeses)} al mes en promedio
              </p>
            </div>
          </li>
        ))}
      </ul>
      {resto > 0 && <p className="mt-4 text-sm text-slate-500">Las demás categorías suman {money(resto)}.</p>}
    </>
  )
}

// Categorías que superaron su límite mensual, de más a menos meses.
function LimitesSuperados({ categorias, anio }) {
  const hayPresupuestos = categorias.some((c) => c.mesesConLimite > 0)
  const superadas = categorias
    .filter((c) => c.mesesExcedidos > 0)
    .sort((a, b) => b.mesesExcedidos - a.mesesExcedidos || b.total - a.total)

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h3 className="mb-1 font-semibold">Límites superados</h3>
      <p className="mb-3 text-xs text-slate-500">Meses en que cada categoría pasó su límite, de los que tenía presupuesto.</p>
      {superadas.length === 0 && (
        <p className="text-sm text-slate-500">
          {hayPresupuestos ? `No superaste ningún límite en ${anio}.` : `No hay presupuestos en ${anio}.`}
        </p>
      )}
      <ul className="divide-y divide-slate-100 text-sm">
        {superadas.map((c) => (
          <li key={c.categoriaId} className="flex items-baseline justify-between gap-3 py-2.5">
            <span className="min-w-0 font-medium break-words">{c.nombre}</span>
            <span className="whitespace-nowrap text-rose-700">
              {c.mesesExcedidos} de {c.mesesConLimite} {c.mesesConLimite === 1 ? 'mes' : 'meses'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
