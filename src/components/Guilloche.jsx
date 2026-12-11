// Patrón guilloché: las líneas entrelazadas que se imprimen en billetes y cheques.
// Cada banda es una familia de curvas casi idénticas, desfasadas entre sí, que al
// cruzarse forman el tejido característico. Se calcula una sola vez al cargar el módulo.

const PUNTOS = 1440

// Curva polar cerrada: radio = base + amplitud · sin(ondas · t + fase).
function onda(base, amplitud, ondas, fase, modulacion = 0) {
  let path = ''
  for (let i = 0; i <= PUNTOS; i++) {
    const t = (i / PUNTOS) * 2 * Math.PI
    const r = base + amplitud * Math.sin(ondas * t + fase) + modulacion * Math.sin(3 * t + fase)
    path += `${i ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`
  }
  return path + 'Z'
}

function familia(copias, crear) {
  return Array.from({ length: copias }, (_, k) => crear(k, copias))
}

const BANDAS = [
  // Trenza exterior: borde del sello.
  ...familia(8, (k, n) => ({ d: onda(262, 12, 48, (k * Math.PI) / n), opacidad: 0.45 })),
  // Roseta central: pétalos anchos que se entretejen.
  ...familia(14, (k, n) => ({ d: onda(165, 72, 9, (k * Math.PI * 0.5) / n, 6), opacidad: 0.32 })),
  // Anillo interior fino.
  ...familia(6, (k, n) => ({ d: onda(72, 16, 24, (k * Math.PI) / n), opacidad: 0.45 })),
]

export default function Guilloche({ className = '' }) {
  return (
    <svg viewBox="-300 -300 600 600" className={`guilloche ${className}`} aria-hidden="true" focusable="false">
      {BANDAS.map((banda, i) => (
        <path
          key={i}
          d={banda.d}
          pathLength="1"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeOpacity={banda.opacidad}
          style={{ animationDelay: `${i * 45}ms` }}
        />
      ))}
    </svg>
  )
}
