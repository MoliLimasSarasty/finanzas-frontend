import { useState } from 'react'
import Field from './Field'
import FormButtons from './FormButtons'
import { inputClass } from './styles'
import { erroresDeFormulario } from '../api/client'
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

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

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
