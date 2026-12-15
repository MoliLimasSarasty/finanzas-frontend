import { useRef, useState } from 'react'
import Field from './Field'
import FormButtons from './FormButtons'
import { inputClass } from './styles'
import { erroresDeFormulario } from '../api/client'
import { sugerirCategoria } from '../api/services'
import { hoy } from '../utils/fechas'

// Formulario para crear o editar un ingreso. Si recibe "movimiento", es una edición.
// "categorias" son solo las de ingreso.
export default function IngresoForm({ movimiento, categorias, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    descripcion: movimiento?.descripcion ?? '',
    importe: movimiento?.importe ?? '',
    categoriaId: movimiento?.categoriaId ?? '',
    fecha: movimiento?.fecha ?? hoy(),
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [sugerencia, setSugerencia] = useState(null)
  const [estadoSugerencia, setEstadoSugerencia] = useState('')
  const [errorDeSugerencia, setErrorDeSugerencia] = useState('')
  const [consultandoSugerencia, setConsultandoSugerencia] = useState(false)
  const solicitudSugerencia = useRef(0)

  const dejarCategoriaManual = () => {
    if (sugerencia && String(form.categoriaId) === String(sugerencia.categoriaId)) {
      setForm((actual) => ({ ...actual, categoriaId: '' }))
    }
    setSugerencia(null)
  }

  const change = (e) => {
    const { name, value } = e.target
    if (name === 'descripcion' || name === 'importe') {
      solicitudSugerencia.current += 1
      setConsultandoSugerencia(false)
      setEstadoSugerencia('')
      setErrorDeSugerencia('')
      setForm((actual) => ({
        ...actual,
        [name]: value,
        ...(sugerencia && String(actual.categoriaId) === String(sugerencia.categoriaId) ? { categoriaId: '' } : {}),
      }))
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

  const solicitarSugerencia = async () => {
    const idSolicitud = solicitudSugerencia.current + 1
    solicitudSugerencia.current = idSolicitud
    setConsultandoSugerencia(true)
    setEstadoSugerencia('')
    setErrorDeSugerencia('')
    try {
      const resultado = await sugerirCategoria({
        descripcion: form.descripcion.trim(),
        importe: Number(form.importe),
        tipo: 'INGRESO',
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
    if (!form.descripcion.trim()) errs.descripcion = 'Escribe una descripción'
    if (!(Number(form.importe) > 0)) errs.importe = 'El monto debe ser mayor que 0'
    if (!form.categoriaId) errs.categoriaId = 'Elige una categoría'
    if (!form.fecha) errs.fecha = 'Elige una fecha'
    else if (form.fecha > hoy()) errs.fecha = 'La fecha no puede ser posterior a hoy'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSaving(true)
    try {
      await onSubmit({ ...form, descripcion: form.descripcion.trim(), importe: Number(form.importe) })
    } catch (err) {
      const { general, campos } = erroresDeFormulario(err, 'No se pudo guardar. Intenta de nuevo.')
      setErrors({ ...campos, general })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Descripción" error={errors.descripcion}>
        <input name="descripcion" value={form.descripcion} onChange={change} maxLength={140} autoFocus className={inputClass} placeholder="Ej: Salario de octubre" />
      </Field>

      <Field label="Monto (COP)" error={errors.importe}>
        <input name="importe" type="number" min="0" step="1" value={form.importe} onChange={change} className={inputClass} />
      </Field>

      <div className="mb-4">
        <button
          type="button"
          onClick={solicitarSugerencia}
          disabled={consultandoSugerencia || !form.descripcion.trim() || !(Number(form.importe) > 0)}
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
        <select name="categoriaId" value={form.categoriaId} onChange={change} className={inputClass}>
          <option value="">Selecciona…</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
      </Field>

      <Field label="Fecha" error={errors.fecha}>
        <input name="fecha" type="date" max={hoy()} value={form.fecha} onChange={change} className={inputClass} />
      </Field>

      {errors.general && <p role="alert" className="mb-4 text-sm text-rose-600">{errors.general}</p>}

      <FormButtons saving={saving} onCancel={onCancel} />
    </form>
  )
}
