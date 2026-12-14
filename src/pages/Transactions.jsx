import { useState } from 'react'
import Confirmacion from '../components/Confirmacion'
import GastoForm from '../components/GastoForm'
import GastosPorCategoria from '../components/GastosPorCategoria'
import GastosPorComercio from '../components/GastosPorComercio'
import GastosPorProducto from '../components/GastosPorProducto'
import IngresoForm from '../components/IngresoForm'
import Ingresos from '../components/Ingresos'
import Modal from '../components/Modal'
import { mensajeDeError } from '../api/client'
import { crearGasto, crearIngreso, editarMovimiento, eliminarMovimiento, getCategories } from '../api/services'
import { mesActual } from '../utils/fechas'
import { useCarga } from '../utils/useCarga'

const PESTANAS = [
  { valor: 'INGRESO', texto: 'Ingresos' },
  { valor: 'GASTO', texto: 'Gastos' },
]

const VISTAS_DE_GASTOS = [
  { valor: 'comercio', texto: 'Por comercio' },
  { valor: 'categoria', texto: 'Por categoría' },
  { valor: 'producto', texto: 'Por producto' },
]

// Formas de cargar facturas electrónicas que aún no existen: se muestran desactivadas.
const CARGAS_DE_FACTURAS = ['Conectar correo electrónico', 'Cargar factura (ZIP)']

// Grupo de botones para elegir una opción.
function Selector({ opciones, valor, onChange }) {
  return (
    <div className="inline-flex rounded-lg bg-slate-200 p-1 text-sm">
      {opciones.map((o) => (
        <button
          key={o.valor}
          onClick={() => onChange(o.valor)}
          aria-pressed={valor === o.valor}
          className="rounded-md px-4 py-1.5 font-medium text-slate-600 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
        >
          {o.texto}
        </button>
      ))}
    </div>
  )
}

export default function Transactions() {
  const [mes, setMes] = useState(mesActual())
  const [tipo, setTipo] = useState('INGRESO')
  const [vista, setVista] = useState('comercio')
  const [recarga, setRecarga] = useState(0) // al aumentar, las listas se vuelven a pedir
  const [error, setError] = useState('')
  // null = formulario cerrado; {} = movimiento nuevo; { movimiento } = edición
  const [formulario, setFormulario] = useState(null)
  const [eliminando, setEliminando] = useState(null) // movimiento pendiente de confirmar
  const { datos: categorias, error: errorDeCategorias } = useCarga(getCategories, 0)

  const esIngreso = tipo === 'INGRESO'
  const movimiento = formulario?.movimiento
  const recargar = () => setRecarga((n) => n + 1)
  const nombreDeCategoria = (id) => categorias?.find((c) => c.id === id)?.nombre ?? ''

  // 404 o 409: otra sesión cambió o borró el movimiento, así que se recarga la lista.
  const recargarSiCambio = (err) => {
    if ([404, 409].includes(err.response?.status)) recargar()
  }

  // Si falla, el error vuelve al formulario, que lo muestra sin cerrarse.
  const handleSave = async (datos) => {
    try {
      if (movimiento) await editarMovimiento(movimiento.id, { ...datos, version: movimiento.version })
      else if (esIngreso) await crearIngreso(datos)
      else await crearGasto(datos)
    } catch (err) {
      recargarSiCambio(err)
      throw err
    }
    setFormulario(null)
    setError('')
    setMes(datos.fecha.slice(0, 7)) // muestra el mes en el que quedó el movimiento
    recargar()
  }

  const handleDelete = async () => {
    setEliminando(null)
    try {
      await eliminarMovimiento(eliminando.id)
      setError('')
      recargar()
    } catch (err) {
      recargarSiCambio(err)
      setError(mensajeDeError(err, 'No se pudo eliminar el movimiento.'))
    }
  }

  const acciones = { nombreDeCategoria, onEditar: (m) => setFormulario({ movimiento: m }), onEliminar: setEliminando }
  const Formulario = esIngreso ? IngresoForm : GastoForm
  const textoDelTipo = esIngreso ? 'ingreso' : 'gasto'

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Ingresos y gastos</h2>
        <input
          type="month"
          value={mes}
          max={mesActual()}
          onChange={(e) => e.target.value && setMes(e.target.value)}
          aria-label="Mes"
          className="rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Selector opciones={PESTANAS} valor={tipo} onChange={setTipo} />
        <div className="flex flex-wrap gap-2">
          {!esIngreso &&
            CARGAS_DE_FACTURAS.map((texto) => (
              <button
                key={texto}
                disabled
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-500 disabled:cursor-not-allowed"
              >
                {texto} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs">Próximamente</span>
              </button>
            ))}
          <button
            onClick={() => setFormulario({})}
            disabled={!categorias}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            + Nuevo {textoDelTipo}
          </button>
        </div>
      </div>

      {(error || errorDeCategorias) && (
        <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error || errorDeCategorias}</p>
      )}

      {/* key={mes}: al cambiar de mes, la lista empieza de cero en vez de mostrar la del mes anterior. */}
      {esIngreso ? (
        <Ingresos key={mes} mes={mes} recarga={recarga} {...acciones} />
      ) : (
        <>
          <div className="mb-4">
            <Selector opciones={VISTAS_DE_GASTOS} valor={vista} onChange={setVista} />
          </div>
          {vista === 'comercio' && <GastosPorComercio key={mes} mes={mes} recarga={recarga} {...acciones} />}
          {vista === 'categoria' && <GastosPorCategoria key={mes} mes={mes} recarga={recarga} />}
          {vista === 'producto' && (
            <GastosPorProducto key={mes} mes={mes} recarga={recarga} nombreDeCategoria={nombreDeCategoria} />
          )}
        </>
      )}

      {eliminando && (
        <Confirmacion
          titulo={`Eliminar ${textoDelTipo}`}
          textoAceptar="Eliminar"
          peligro
          onAceptar={handleDelete}
          onCancelar={() => setEliminando(null)}
        >
          <p>¿Eliminar <strong className="break-words text-slate-800">{eliminando.descripcion}</strong> del {eliminando.fecha}?</p>
          <p>Esta acción no se puede deshacer.</p>
        </Confirmacion>
      )}

      {formulario && (
        <Modal title={`${movimiento ? 'Editar' : 'Nuevo'} ${textoDelTipo}`} onClose={() => setFormulario(null)}>
          <Formulario
            movimiento={movimiento}
            categorias={(categorias ?? []).filter((c) => c.tipo === tipo)}
            onSubmit={handleSave}
            onCancel={() => setFormulario(null)}
          />
        </Modal>
      )}
    </div>
  )
}
