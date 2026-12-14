// Mensaje para una lista que está cargando, que falló o que está vacía.
export default function EstadoDeCarga({ datos, error, vacio }) {
  if (error) return <p role="alert" className="p-4 text-sm text-rose-600">{error}</p>
  if (!datos) return <p className="p-4 text-sm text-slate-500">Cargando…</p>
  if (datos.length === 0) return <p className="p-4 text-sm text-slate-500">{vacio}</p>
  return null
}
