import { useState } from 'react'
import Field from './Field'
import FormButtons from './FormButtons'
import { inputClass } from './styles'
import { erroresDeFormulario } from '../api/client'
import { COLORES, ICONOS } from '../utils/categorias'

const LARGO_MAXIMO_DEL_NOMBRE = 50 // el mismo límite del backend

// Formulario para crear o editar una categoría.
// "initial" siempre trae tipo, nombre, color e icono; si además trae id, es una edición.
// "existing" es la lista de categorías actuales, para evitar nombres repetidos.
export default function CategoryForm({ initial, existing, onSubmit, onCancel }) {
  const isEdit = Boolean(initial.id)
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const errs = {}
    const nombre = form.nombre.trim()
    const duplicated = existing.some(
      (c) => c.id !== initial.id && c.tipo === form.tipo && c.nombre.toLowerCase() === nombre.toLowerCase(),
    )
    if (!nombre) errs.nombre = 'Escribe un nombre'
    else if (nombre.length > LARGO_MAXIMO_DEL_NOMBRE) errs.nombre = `Máximo ${LARGO_MAXIMO_DEL_NOMBRE} caracteres`
    else if (duplicated) errs.nombre = 'Ya existe una categoría con ese nombre'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSaving(true)
    try {
      await onSubmit({ ...form, nombre: form.nombre.trim() })
    } catch (err) {
      const { general, campos } = erroresDeFormulario(err, 'No se pudo guardar. Intenta de nuevo.')
      setErrors({ ...campos, general })
    } finally {
      setSaving(false)
    }
  }

  const typeButton = (tipo, label, activeClass) => (
    <button
      type="button"
      disabled={isEdit}
      onClick={() => setForm({ ...form, tipo })}
      className={`flex-1 rounded-lg py-2 font-medium disabled:cursor-not-allowed ${form.tipo === tipo ? activeClass : 'bg-slate-100 text-slate-600'}`}
    >
      {label}
    </button>
  )

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-1 flex gap-2">
        {typeButton('GASTO', 'Gasto', 'bg-rose-600 text-white')}
        {typeButton('INGRESO', 'Ingreso', 'bg-emerald-600 text-white')}
      </div>
      <p className="mb-4 text-xs text-slate-500">
        {isEdit ? 'El tipo no se puede cambiar después de crear la categoría.' : 'Elige si es una categoría de gastos o de ingresos.'}
      </p>

      <Field label="Nombre" error={errors.nombre}>
        <input
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          maxLength={LARGO_MAXIMO_DEL_NOMBRE}
          autoFocus
          className={inputClass}
          placeholder="Ej: Restaurantes"
        />
      </Field>

      <fieldset className="mb-4">
        <legend className="mb-1 text-sm font-medium">Color</legend>
        <div className="flex flex-wrap gap-2">
          {COLORES.map(({ valor, etiqueta }) => (
            <button
              key={valor}
              type="button"
              aria-label={etiqueta}
              title={etiqueta}
              aria-pressed={form.color?.toUpperCase() === valor}
              onClick={() => setForm({ ...form, color: valor })}
              className="size-8 rounded-full ring-slate-700 ring-offset-2 aria-pressed:ring-2"
              style={{ backgroundColor: valor }}
            />
          ))}
        </div>
        {errors.color && <p className="mt-1 text-sm text-rose-600">{errors.color}</p>}
      </fieldset>

      <fieldset className="mb-4">
        <legend className="mb-1 text-sm font-medium">Icono</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(ICONOS).map(([codigo, { Icono, etiqueta }]) => (
            <button
              key={codigo}
              type="button"
              aria-label={etiqueta}
              title={etiqueta}
              aria-pressed={form.icono === codigo}
              onClick={() => setForm({ ...form, icono: codigo })}
              className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 ring-slate-700 hover:bg-slate-200 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:ring-2"
            >
              <Icono size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        {errors.icono && <p className="mt-1 text-sm text-rose-600">{errors.icono}</p>}
      </fieldset>

      {errors.general && <p role="alert" className="mb-4 text-sm text-rose-600">{errors.general}</p>}

      <FormButtons saving={saving} onCancel={onCancel} />
    </form>
  )
}
