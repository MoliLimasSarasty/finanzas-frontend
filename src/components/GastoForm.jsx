import { useRef, useState } from 'react'
import Field from './Field'
import FormButtons from './FormButtons'
import { inputClass } from './styles'
import { erroresDeFormulario } from '../api/client'
import { getComercios, sugerirCategoria } from '../api/services'
import { hoy } from '../utils/fechas'
import { useCarga } from '../utils/useCarga'

// El backend nombra los campos de la línea como "lineas[0].valorTotal"; aquí se usan sin el prefijo.
const sinPrefijoDeLinea = (campos) =>
  Object.fromEntries(Object.entries(campos).map(([campo, mensaje]) => [campo.replace(/^lineas\[\d+\]\./, ''), mensaje]))

// Formulario para crear o editar un gasto de una sola línea. Si recibe "movimiento", es una edición.
// "categorias" son solo las de gasto.
export default function GastoForm({ movimiento, categorias, onSubmit, onCancel }) {
  const linea = movimiento?.lineas[0]
  // Guardar reemplaza todas las líneas: si hay varias no se tocan, para no perder ninguna.
  const variasLineas = movimiento?.lineas.length > 1

  const [form, setForm] = useState({
    comercio: movimiento?.comercio ?? '',
    descripcion: linea?.descripcion ?? '',
    valorTotal: linea?.valorTotal ?? '',
    categoriaId: linea?.categoriaId ?? '',
    fecha: movimiento?.fecha ?? hoy(),
  })
  // Mientras la persona no elija la categoría, se propone la del comercio.
  const [categoriaElegida, setCategoriaElegida] = useState(Boolean(movimiento))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [sugerencia, setSugerencia] = useState(null)
  const [estadoSugerencia, setEstadoSugerencia] = useState('')
  const [errorDeSugerencia, setErrorDeSugerencia] = useState('')
  const [consultandoSugerencia, setConsultandoSugerencia] = useState(false)
  const solicitudSugerencia = useRef(0)
  const { datos: comercios } = useCarga(getComercios, 0) // si falla, solo se pierden las sugerencias

  const dejarCategoriaManual = () => {
    if (sugerencia && String(form.categoriaId) === String(sugerencia.categoriaId)) {
      setForm((actual) => ({ ...actual, categoriaId: '' }))
      setCategoriaElegida(false)
    }
    setSugerencia(null)
  }

  const change = (e) => {
    const { name, value } = e.target
    if (name === 'descripcion' || name === 'valorTotal') {
      solicitudSugerencia.current += 1
      setConsultandoSugerencia(false)
      setEstadoSugerencia('')
      setErrorDeSugerencia('')
      setForm((actual) => ({
        ...actual,
        [name]: value,
        ...(sugerencia && String(actual.categoriaId) === String(sugerencia.categoriaId) ? { categoriaId: '' } : {}),
      }))
      if (sugerencia && String(form.categoriaId) === String(sugerencia.categoriaId)) setCategoriaElegida(false)
      setSugerencia(null)
      return
    }
    if (name === 'categoriaId') {
      solicitudSugerencia.current += 1
      setConsultandoSugerencia(false)
      setSugerencia(null)
      setEstadoSugerencia('')
      setErrorDeSugerencia('')
    }
    setForm({ ...form, [name]: value })
  }

  const changeComercio = (e) => {
    const comercio = e.target.value
    const conocido = comercios?.find((c) => c.nombre.toLowerCase() === comercio.trim().toLowerCase())
    const categoriaFueSugerida = sugerencia && String(form.categoriaId) === String(sugerencia.categoriaId)
    solicitudSugerencia.current += 1
    setConsultandoSugerencia(false)
    setEstadoSugerencia('')
    setErrorDeSugerencia('')
    setForm({
      ...form,
      comercio,
      categoriaId: categoriaElegida && !categoriaFueSugerida ? form.categoriaId : (conocido?.categoriaId ?? ''),
    })
    if (categoriaFueSugerida) setCategoriaElegida(false)
    setSugerencia(null)
  }

  const changeCategoria = (e) => {
    setCategoriaElegida(e.target.value !== '')
    change(e)
  }

  const solicitarSugerencia = async () => {
    const idSolicitud = solicitudSugerencia.current + 1
    solicitudSugerencia.current = idSolicitud
    setConsultandoSugerencia(true)
    setEstadoSugerencia('')
    setErrorDeSugerencia('')
    try {
      const resultado = await sugerirCategoria({
        descripcion: form.descripcion.trim(),
        comercio: form.comercio.trim(),
        importe: Number(form.valorTotal),
        tipo: 'GASTO',
      })
      if (solicitudSugerencia.current !== idSolicitud) return
      const categoria = categorias.find((c) => String(c.id) === String(resultado.categoriaId))
      if (resultado.categoriaId == null || resultado.origen === 'NINGUNA') {
        dejarCategoriaManual()
        setEstadoSugerencia('No se encontró una categoría sugerida. Elige una manualmente.')
        return
      }
      if (!categoria) {
        dejarCategoriaManual()
        setEstadoSugerencia('La categoría sugerida no está en la lista disponible. Elige una manualmente.')
        return
      }
      setForm((actual) => ({ ...actual, categoriaId: String(categoria.id) }))
      setCategoriaElegida(true)
      setSugerencia({ categoriaId: categoria.id, nombre: categoria.nombre, origen: resultado.origen })
    } catch (err) {
      if (solicitudSugerencia.current === idSolicitud && err.response?.status !== 401) {
        dejarCategoriaManual()
        setErrorDeSugerencia('No se pudo consultar una sugerencia. Puedes elegir la categoría manualmente.')
      }
    } finally {
      if (solicitudSugerencia.current === idSolicitud) setConsultandoSugerencia(false)
    }
  }

  const validate = () => {
    const errs = {}
    if (!form.comercio.trim()) errs.comercio = 'Escribe el comercio'
    if (!form.fecha) errs.fecha = 'Elige una fecha'
    else if (form.fecha > hoy()) errs.fecha = 'La fecha no puede ser posterior a hoy'
    if (variasLineas) return errs
    if (!form.descripcion.trim()) errs.descripcion = 'Escribe una descripción'
    if (!(Number(form.valorTotal) > 0)) errs.valorTotal = 'El monto debe ser mayor que 0'
    if (!form.categoriaId) errs.categoriaId = 'Elige una categoría'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    const gasto = { comercio: form.comercio.trim(), fecha: form.fecha }
    if (!variasLineas) {
      gasto.lineas = [
        {
          descripcion: form.descripcion.trim(),
          cantidad: linea?.cantidad, // al editar se conserva; al crear, el backend pone 1
          valorTotal: Number(form.valorTotal),
          categoriaId: form.categoriaId,
        },
      ]
    }

    setSaving(true)
    try {
      await onSubmit(gasto)
    } catch (err) {
      const { general, campos } = erroresDeFormulario(err, 'No se pudo guardar. Intenta de nuevo.')
      setErrors({ ...sinPrefijoDeLinea(campos), general })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Comercio" error={errors.comercio}>
        <input name="comercio" list="comercios" autoComplete="off" value={form.comercio} onChange={changeComercio} maxLength={100} autoFocus className={inputClass} placeholder="Ej: Supermercado del barrio" />
        <datalist id="comercios">
          {comercios?.map((c) => <option key={c.id} value={c.nombre} />)}
        </datalist>
      </Field>

      {variasLineas ? (
        <p className="mb-4 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">
          Este gasto tiene {movimiento.lineas.length} productos. Aquí solo puedes cambiar el comercio y la fecha.
        </p>
      ) : (
        <>
          <Field label="Descripción" error={errors.descripcion}>
            <input name="descripcion" value={form.descripcion} onChange={change} maxLength={200} className={inputClass} placeholder="Ej: Mercado del mes" />
          </Field>

          <Field label="Monto (COP)" error={errors.valorTotal ?? errors.lineas}>
            <input name="valorTotal" type="number" min="0" step="1" value={form.valorTotal} onChange={change} className={inputClass} />
          </Field>

          <div className="mb-4">
            <button
              type="button"
              onClick={solicitarSugerencia}
              disabled={consultandoSugerencia || !form.descripcion.trim() || !(Number(form.valorTotal) > 0)}
              className="rounded-lg border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {consultandoSugerencia ? 'Consultando…' : 'Sugerir categoría'}
            </button>
            {sugerencia && (
              <p role="status" className="mt-2 text-sm text-slate-600">
                {sugerencia.origen === 'IA'
                  ? 'Sugerencia de IA'
                  : sugerencia.origen === 'REGLA_USUARIO' ? 'Regla del usuario' : 'Categoría propuesta'}: {sugerencia.nombre}
              </p>
            )}
            {estadoSugerencia && <p role="status" className="mt-2 text-sm text-slate-600">{estadoSugerencia}</p>}
            {errorDeSugerencia && <p role="status" className="mt-2 text-sm text-amber-700">{errorDeSugerencia}</p>}
          </div>

          <Field label="Categoría" error={errors.categoriaId}>
            <select name="categoriaId" value={form.categoriaId} onChange={changeCategoria} className={inputClass}>
              <option value="">Selecciona…</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </Field>
        </>
      )}

      <Field label="Fecha" error={errors.fecha}>
        <input name="fecha" type="date" max={hoy()} value={form.fecha} onChange={change} className={inputClass} />
      </Field>

      {errors.general && <p role="alert" className="mb-4 text-sm text-rose-600">{errors.general}</p>}

      <FormButtons saving={saving} onCancel={onCancel} />
    </form>
  )
}
