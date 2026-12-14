import Modal from './Modal'

// Ventana para confirmar una acción. Cerrarla de cualquier forma equivale a cancelar.
// peligro pinta de rojo el botón de aceptar: se usa cuando la acción borra datos.
export default function Confirmacion({ titulo, textoAceptar, peligro = false, onAceptar, onCancelar, children }) {
  return (
    <Modal title={titulo} onClose={onCancelar}>
      <div className="space-y-3 text-sm text-slate-600">{children}</div>
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          autoFocus
          onClick={onCancelar}
          className="rounded-lg px-4 py-2 text-slate-600 hover:bg-slate-100"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onAceptar}
          className={`rounded-lg px-4 py-2 font-semibold text-white ${peligro ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'}`}
        >
          {textoAceptar}
        </button>
      </div>
    </Modal>
  )
}
