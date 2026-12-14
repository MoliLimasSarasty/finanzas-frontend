import { useEffect, useState } from 'react'
import Confirmacion from '../components/Confirmacion'
import Modal from '../components/Modal'
import CategoryForm from '../components/CategoryForm'
import CategoryIcon from '../components/CategoryIcon'
import { mensajeDeError } from '../api/client'
import { createCategory, deleteCategory, getCategories, updateCategory } from '../api/services'
import { COLORES, ICONO_POR_DEFECTO } from '../utils/categorias'

const SECTIONS = [
  { tipo: 'GASTO', title: 'Categorías de gastos', dot: 'bg-rose-500' },
  { tipo: 'INGRESO', title: 'Categorías de ingresos', dot: 'bg-emerald-500' },
]

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // null = formulario cerrado; un objeto = la categoría que se está creando o editando
  const [editing, setEditing] = useState(null)
  const [eliminando, setEliminando] = useState(null) // categoría pendiente de confirmar

  const load = () =>
    getCategories()
      .then((cats) => {
        setCategories([...cats].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')))
        setError('')
      })
      .catch((err) => setError(mensajeDeError(err, 'No se pudieron cargar las categorías.')))
      .finally(() => setLoading(false))

  useEffect(() => {
    load()
  }, [])

  // 404 o 409: la lista quedó desactualizada (otra sesión cambió o borró algo), así que se recarga.
  const recargarSiCambio = (err) => {
    if ([404, 409].includes(err.response?.status)) return load()
  }

  // Si falla, el error vuelve al formulario, que lo muestra sin cerrarse.
  const handleSave = async (data) => {
    try {
      if (editing.id) await updateCategory(editing.id, data)
      else await createCategory(data)
    } catch (err) {
      recargarSiCambio(err)
      throw err
    }
    setEditing(null)
    load()
  }

  // El backend decide si se puede eliminar: responde 409 si la categoría está en uso.
  const handleDelete = async () => {
    setEliminando(null)
    try {
      await deleteCategory(eliminando.id)
      load()
    } catch (err) {
      await recargarSiCambio(err)
      setError(mensajeDeError(err, 'No se pudo eliminar la categoría.'))
    }
  }

  return (
    <div>
      <h2 className="mb-1 text-2xl font-bold">Categorías</h2>
      <p className="mb-6 text-slate-500">Organiza tus ingresos y gastos con las categorías que tengan sentido para ti.</p>

      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {SECTIONS.map((section) => {
          const list = categories.filter((c) => c.tipo === section.tipo)
          return (
            <section key={section.tipo} className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-semibold">
                  <span className={`h-2.5 w-2.5 rounded-full ${section.dot}`} />
                  {section.title}
                </h3>
                <button
                  onClick={() => setEditing({ tipo: section.tipo, nombre: '', color: COLORES[0].valor, icono: ICONO_POR_DEFECTO })}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  + Agregar
                </button>
              </div>

              {list.length === 0 && !error && (
                <p className="text-sm text-slate-500">{loading ? 'Cargando…' : 'No hay categorías todavía.'}</p>
              )}

              <ul className="divide-y divide-slate-100">
                {list.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-2 py-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <CategoryIcon icono={c.icono} color={c.color} />
                      <p className="min-w-0 font-medium break-words">{c.nombre}</p>
                    </div>
                    <div className="flex shrink-0 gap-3 text-sm">
                      <button onClick={() => setEditing(c)} className="text-emerald-700 hover:underline">Editar</button>
                      <button onClick={() => setEliminando(c)} className="text-rose-600 hover:underline">Eliminar</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      {eliminando && (
        <Confirmacion
          titulo="Eliminar categoría"
          textoAceptar="Eliminar"
          peligro
          onAceptar={handleDelete}
          onCancelar={() => setEliminando(null)}
        >
          <p>¿Eliminar la categoría <strong className="break-words text-slate-800">{eliminando.nombre}</strong>?</p>
          <p>Esta acción no se puede deshacer.</p>
        </Confirmacion>
      )}

      {editing && (
        <Modal title={editing.id ? 'Editar categoría' : 'Nueva categoría'} onClose={() => setEditing(null)}>
          <CategoryForm initial={editing} existing={categories} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  )
}
