// Grupo de botones para elegir una opción. Cada opción es { valor, texto }.
export default function Selector({ opciones, valor, onChange }) {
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
