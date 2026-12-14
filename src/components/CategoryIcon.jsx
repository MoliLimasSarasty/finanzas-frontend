import { COLOR_POR_DEFECTO, ICONO_POR_DEFECTO, ICONOS } from '../utils/categorias'

// Icono de una categoría sobre un fondo suave de su mismo color.
// Es decorativo: el nombre de la categoría siempre va al lado.
export default function CategoryIcon({ icono, color }) {
  const { Icono } = ICONOS[icono] ?? ICONOS[ICONO_POR_DEFECTO]
  const tono = color ?? COLOR_POR_DEFECTO
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full"
      style={{ color: tono, backgroundColor: `${tono}22` }}
    >
      <Icono size={18} />
    </span>
  )
}
