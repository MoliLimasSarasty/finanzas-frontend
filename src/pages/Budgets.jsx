import { useState } from 'react'
import { Link } from 'react-router-dom'
import BudgetForm from '../components/BudgetForm'
import Confirmacion from '../components/Confirmacion'
import EstadoDeCarga from '../components/EstadoDeCarga'
import FilaDeCategoria from '../components/FilaDeCategoria'
import Modal from '../components/Modal'
import StatCard from '../components/StatCard'
import { mensajeDeError } from '../api/client'
import {
  cambiarLimite, copiarPresupuestos, crearPresupuesto, eliminarPresupuesto, getCategories, getPresupuestosDelMes,
} from '../api/services'
import { mesActual, mesAnterior } from '../utils/fechas'
import { money } from '../utils/format'
import { useCarga } from '../utils/useCarga'

// "2026-10" -> "octubre de 2026"
const monthLabel = (month) =>
  new Date(`${month}-01T00:00:00`).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })

// Aspecto de cada estado, en tonos suaves para que varias filas seguidas no cansen. El backend decide el estado según el porcentaje usado.
const ESTADOS = {
  OK: { bar: 'bg-emerald-300', text: 'text-slate-500', label: 'Dentro del presupuesto' },
  CERCA: { bar: 'bg-amber-300', text: 'text-amber-700', label: 'Cerca del límite' },
  EXCEDIDO: { bar: 'bg-rose-300', text: 'text-rose-700', label: 'Excedido' },
}

// Filtros de la lista de categorías, con el color de cada estado. activo es el aspecto del filtro elegido.
const FILTROS = [
  { valor: 'TODAS', texto: 'Todas', punto: 'bg-slate-400', activo: 'border-slate-400 bg-slate-200 text-slate-800' },
  { valor: 'EXCEDIDO', texto: 'Excedido', punto: 'bg-rose-400', activo: 'border-rose-300 bg-rose-100 text-rose-800' },
  { valor: 'CERCA', texto: 'Cerca del límite', punto: 'bg-amber-400', activo: 'border-amber-300 bg-amber-100 text-amber-800' },
  { valor: 'OK', texto: 'Dentro del presupuesto', punto: 'bg-emerald-400', activo: 'border-emerald-300 bg-emerald-100 text-emerald-800' },
]

export default function Budgets() {
  const [mes, setMes] = useState(mesActual())
  const [recarga, setRecarga] = useState(0) // al aumentar, los presupuestos se vuelven a pedir
  const [aviso, setAviso] = useState('') // resultado de una acción
  const [error, setError] = useState('')
  const [copiando, setCopiando] = useState(false)
  const [confirmandoCopia, setConfirmandoCopia] = useState(false)
  const [eliminando, setEliminando] = useState(null) // presupuesto pendiente de confirmar
  const [filtro, setFiltro] = useState('TODAS') // solo afecta a la lista de categorías, no a los totales
  const [abierta, setAbierta] = useState(null) // categoría desplegada
  // null = formulario cerrado; {} = presupuesto nuevo; { presupuesto } = edición
  const [formulario, setFormulario] = useState(null)

  const { datos: categorias, error: errorDeCategorias } = useCarga(getCategories, 0)
  const carga = useCarga(getPresupuestosDelMes, recarga, mes)
  // Al cambiar de mes, lo anterior no se muestra mientras llega la respuesta.
  const datos = carga.datos?.mes === mes ? carga.datos : null

  const presupuestos = datos?.presupuestos ?? []
  const conEstado = (estado) => (estado === 'TODAS' ? presupuestos : presupuestos.filter((p) => p.estado === estado))
  const visibles = conEstado(filtro)
  const excedidos = conEstado('EXCEDIDO').length
  const superado = datos?.totalGastado > datos?.totalPresupuestado

  const conPresupuesto = new Set(presupuestos.map((p) => p.categoriaId))
  const disponibles = (categorias ?? []).filter((c) => c.tipo === 'GASTO' && !conPresupuesto.has(c.id))
  const listo = Boolean(datos && categorias)

  const recargar = () => setRecarga((n) => n + 1)

  // 404 o 409: otra sesión cambió los presupuestos, así que se recargan.
  const recargarSiCambio = (err) => {
    if ([404, 409].includes(err.response?.status)) recargar()
  }

  const limpiarMensajes = () => {
    setAviso('')
    setError('')
  }

  const changeMes = (e) => {
    if (!e.target.value) return
    setMes(e.target.value)
    setFiltro('TODAS')
    setAbierta(null)
    limpiarMensajes()
  }

  const handleNew = () => {
    limpiarMensajes()
    if (disponibles.length > 0) setFormulario({})
    else setAviso('Todas tus categorías de gasto ya tienen presupuesto este mes. Edita su límite o crea otra categoría.')
  }

  // Si falla, el error vuelve al formulario, que lo muestra sin cerrarse.
  const handleSave = async ({ categoriaId, limite }) => {
    const { presupuesto } = formulario
    try {
      if (presupuesto) await cambiarLimite(presupuesto.id, { limite, version: presupuesto.version })
      else await crearPresupuesto({ categoriaId, mes, limite })
    } catch (err) {
      recargarSiCambio(err)
      throw err
    }
    setFormulario(null)
    limpiarMensajes()
    recargar()
  }

  const handleDelete = async () => {
    setEliminando(null)
    try {
      await eliminarPresupuesto(eliminando.id)
      limpiarMensajes()
      recargar()
    } catch (err) {
      recargarSiCambio(err)
      setError(mensajeDeError(err, 'No se pudo eliminar el presupuesto.'))
    }
  }

  // Solo añade los que faltan: los que ya existen en el mes conservan su límite.
  const handleCopy = async () => {
    const origen = mesAnterior(mes)
    setConfirmandoCopia(false)
    setCopiando(true)
    limpiarMensajes()
    try {
      const { creados, omitidos } = await copiarPresupuestos(origen, mes)
      if (creados + omitidos === 0) setAviso(`No hay presupuestos en ${monthLabel(origen)} para copiar.`)
      else if (creados === 0) setAviso(`No se copió nada: ya tenías todos los presupuestos de ${monthLabel(origen)}. Tus límites no cambiaron.`)
      else {
        const copiados = creados === 1 ? 'Se copió 1 presupuesto' : `Se copiaron ${creados} presupuestos`
        const respetados = omitidos === 1 ? ' 1 ya existía y conservó su límite.' : ` ${omitidos} ya existían y conservaron su límite.`
        setAviso(`${copiados} de ${monthLabel(origen)}.${omitidos > 0 ? respetados : ''}`)
      }
      recargar()
    } catch (err) {
      setError(mensajeDeError(err, 'No se pudieron copiar los presupuestos.'))
    } finally {
      setCopiando(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Presupuestos</h2>
          <p className="text-sm text-slate-500">Límites mensuales de gasto por categoría.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="month"
            value={mes}
            onChange={changeMes}
            aria-label="Mes"
            className="rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
          />
          <button
            onClick={() => (presupuestos.length > 0 ? setConfirmandoCopia(true) : handleCopy())}
            disabled={!listo || copiando}
            className="rounded-lg border border-emerald-600 px-4 py-2 font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
          >
            {copiando ? 'Copiando…' : 'Copiar del mes anterior'}
          </button>
          <button
            onClick={handleNew}
            disabled={!listo}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            + Nuevo presupuesto
          </button>
        </div>
      </div>

      {(error || errorDeCategorias) && (
        <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error || errorDeCategorias}</p>
      )}
      {aviso && <p role="status" className="mb-4 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">{aviso}</p>}

      {!datos && <EstadoDeCarga datos={null} error={carga.error} />}

      {datos && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard title="Presupuesto total" value={money(datos.totalPresupuestado)} />
            <StatCard title={`Gastado en ${monthLabel(mes)}`} value={money(datos.totalGastado)} tone={superado ? 'red' : 'slate'} />
            <StatCard
              title={superado ? 'Te pasaste por' : 'Disponible'}
              value={money(Math.abs(datos.totalPresupuestado - datos.totalGastado))}
              tone={superado ? 'red' : 'green'}
            />
          </div>

          {excedidos > 0 && (
            <p className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
              {excedidos === 1 ? 'Una categoría superó' : `${excedidos} categorías superaron`} su límite este mes.
            </p>
          )}

          {presupuestos.length === 0 && (
            <p className="text-slate-500">
              No tienes presupuestos en {monthLabel(mes)}. Crea uno o copia los del mes anterior.
            </p>
          )}

          {presupuestos.length > 0 && (
            <div role="group" aria-label="Filtrar categorías por estado" className="mb-4 flex flex-wrap gap-2 text-sm">
              {FILTROS.map((f) => (
                <button
                  key={f.valor}
                  type="button"
                  onClick={() => setFiltro(f.valor)}
                  aria-pressed={filtro === f.valor}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-medium ${
                    filtro === f.valor ? f.activo : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${f.punto}`} />
                  {f.texto} ({conEstado(f.valor).length})
                </button>
              ))}
            </div>
          )}

          {presupuestos.length > 0 && visibles.length === 0 && (
            <p className="text-slate-500">Ninguna categoría está en este estado en {monthLabel(mes)}.</p>
          )}

          <ul className="space-y-3">
            {visibles.map((p) => {
              const estado = ESTADOS[p.estado]
              const categoria = categorias?.find((c) => c.id === p.categoriaId)
              return (
                <FilaDeCategoria
                  key={p.id}
                  categoriaId={p.categoriaId}
                  nombre={p.nombre}
                  icono={categoria?.icono}
                  color={categoria?.color}
                  detalle={
                    <>
                      {p.porcentaje.toLocaleString('es-CO')} % usado · <span className={`font-medium ${estado.text}`}>{estado.label}</span>
                    </>
                  }
                  valor={
                    <>
                      <span className="flex flex-wrap justify-end gap-x-4 text-sm">
                        <span className="whitespace-nowrap">
                          <span className="font-normal text-slate-500">Proyectado</span> {money(p.limite)}
                        </span>
                        <span className="whitespace-nowrap">
                          <span className="font-normal text-slate-500">Ejecutado</span> {money(p.ejecutado)}
                        </span>
                      </span>
                      <span className={`mt-0.5 block text-xs font-medium ${estado.text}`}>
                        {p.disponible < 0 ? `Excedido por ${money(-p.disponible)}` : `Quedan ${money(p.disponible)}`}
                      </span>
                    </>
                  }
                  mes={mes}
                  recarga={recarga}
                  abierta={abierta === p.categoriaId}
                  onAlternar={setAbierta}
                >
                  <div className="px-4 pb-4">
                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-label={`Uso del presupuesto de ${p.nombre}`}
                      aria-valuenow={Math.min(Math.round(p.porcentaje), 100)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className={`h-full rounded-full ${estado.bar}`} style={{ width: `${Math.min(p.porcentaje, 100)}%` }} />
                    </div>
                    <div className="mt-3 flex justify-end gap-3 text-sm">
                      <button onClick={() => setFormulario({ presupuesto: p })} className="text-emerald-700 hover:underline">Editar</button>
                      <button onClick={() => setEliminando(p)} className="text-slate-500 hover:text-rose-600 hover:underline">Eliminar</button>
                    </div>
                  </div>
                </FilaDeCategoria>
              )
            })}
          </ul>

          {filtro === 'TODAS' && datos.sinPresupuesto.length > 0 && (
            <section className="mt-8">
              <h3 className="mb-3 font-semibold">Gastos sin presupuesto este mes</h3>
              <ul className="space-y-3">
                {datos.sinPresupuesto.map((c) => (
                  <FilaDeCategoria
                    key={c.categoriaId}
                    categoriaId={c.categoriaId}
                    nombre={c.nombre}
                    icono={c.icono}
                    color={c.color}
                    detalle={c.numeroMovimientos === 1 ? '1 gasto' : `${c.numeroMovimientos} gastos`}
                    valor={money(c.total)}
                    mes={mes}
                    recarga={recarga}
                    abierta={abierta === c.categoriaId}
                    onAlternar={setAbierta}
                  />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <p className="mt-6 text-sm text-slate-500">
        ¿Te falta una categoría? Créala en <Link to="/categorias" className="text-emerald-700 hover:underline">Categorías</Link>.
      </p>

      {eliminando && (
        <Confirmacion
          titulo="Eliminar presupuesto"
          textoAceptar="Eliminar"
          peligro
          onAceptar={handleDelete}
          onCancelar={() => setEliminando(null)}
        >
          <p>¿Eliminar el presupuesto de <strong className="break-words text-slate-800">{eliminando.nombre}</strong> de {monthLabel(mes)}?</p>
          <p>Los gastos de esa categoría no se borran.</p>
          <p>Esta acción no se puede deshacer.</p>
        </Confirmacion>
      )}

      {confirmandoCopia && (
        <Confirmacion
          titulo="Copiar del mes anterior"
          textoAceptar="Copiar los que faltan"
          onAceptar={handleCopy}
          onCancelar={() => setConfirmandoCopia(false)}
        >
          <p>
            Ya tienes{' '}
            <strong className="text-slate-800">
              {presupuestos.length === 1 ? '1 presupuesto' : `${presupuestos.length} presupuestos`}
            </strong>{' '}
            en {monthLabel(mes)}.
          </p>
          <p>Solo se añadirán los de {monthLabel(mesAnterior(mes))} que te falten.</p>
          <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">Los que ya tienes no cambiarán.</p>
        </Confirmacion>
      )}

      {formulario && (
        <Modal title={formulario.presupuesto ? 'Editar presupuesto' : 'Nuevo presupuesto'} onClose={() => setFormulario(null)}>
          <BudgetForm
            presupuesto={formulario.presupuesto}
            disponibles={disponibles}
            onSubmit={handleSave}
            onCancel={() => setFormulario(null)}
          />
        </Modal>
      )}
    </div>
  )
}
