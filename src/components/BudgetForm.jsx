import { useState } from 'react'
import Field from './Field'
import FormButtons from './FormButtons'
import { inputClass } from './styles'
import { erroresDeFormulario } from '../api/client'

// Formulario para crear un presupuesto o cambiar su límite. Si recibe "presupuesto", es una edición.
// "disponibles" son las categorías de gasto que todavía no tienen presupuesto en el mes.
export default function BudgetForm({ presupuesto, disponibles, onSubmit, onCancel }) {
  const isEdit = Boolean(presupuesto)
  const [form, setForm] = useState({
    categoriaId: presupuesto?.categoriaId ?? '',
    limite: presupuesto?.limite ?? '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const errs = {}
    if (!form.categoriaId) errs.categoriaId = 'Elige una categoría'
    if (!(Number(form.limite) > 0)) errs.limite = 'El límite debe ser mayor que 0'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSaving(true)
    try {
      await onSubmit({ categoriaId: form.categoriaId, limite: Number(form.limite) })
    } catch (err) {
      const { general, campos } = erroresDeFormulario(err, 'No se pudo guardar. Intenta de nuevo.')
      setErrors({ ...campos, general })
    } finally {
      setSaving(false)
    }
  }

  // En edición la categoría queda fija; solo se cambia el límite.
  const opciones = isEdit ? [{ id: presupuesto.categoriaId, nombre: presupuesto.nombre }] : disponibles

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Categoría de gasto" error={errors.categoriaId}>
        <select name="categoriaId" value={form.categoriaId} onChange={change} disabled={isEdit} className={inputClass}>
          {!isEdit && <option value="">Selecciona…</option>}
          {opciones.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
      </Field>

      <Field label="Límite mensual (COP)" error={errors.limite}>
        <input name="limite" type="number" min="0" step="1" value={form.limite} onChange={change} className={inputClass} autoFocus={isEdit} />
      </Field>

      {errors.general && <p role="alert" className="mb-4 text-sm text-rose-600">{errors.general}</p>}

      <FormButtons saving={saving} onCancel={onCancel} />
    </form>
  )
}
