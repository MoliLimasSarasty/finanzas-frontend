// Fecha de hoy (AAAA-MM-DD) en hora de Bogotá, la misma que usa el backend para rechazar fechas futuras.
export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })

// Mes actual en formato AAAA-MM.
export const mesActual = () => hoy().slice(0, 7)

export const anioActual = () => Number(hoy().slice(0, 4))

// Meses de un año, de enero a diciembre. En el año actual, solo hasta el mes en curso.
export const mesesDelAnio = (anio) =>
  Array.from({ length: 12 }, (_, i) => `${anio}-${String(i + 1).padStart(2, '0')}`).filter((mes) => mes <= mesActual())

// "2026-10" -> "octubre de 2026"
export const nombreDelMes = (mes) =>
  new Date(`${mes}-01T00:00:00`).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })

// "2026-10" -> "oct 26", para los ejes de los gráficos
export const mesCorto = (mes) =>
  `${new Date(`${mes}-01T00:00:00`).toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')} ${mes.slice(2, 4)}`

// "2026-01" -> "2025-12"
export function mesAnterior(mes) {
  const [anio, numero] = mes.split('-').map(Number)
  return numero === 1 ? `${anio - 1}-12` : `${anio}-${String(numero - 1).padStart(2, '0')}`
}

// "2026-02" -> { desde: "2026-02-01", hasta: "2026-02-28" }
export function rangoDelMes(mes) {
  const [anio, numero] = mes.split('-').map(Number)
  const ultimoDia = new Date(anio, numero, 0).getDate() // el día 0 del mes siguiente es el último de este
  return { desde: `${mes}-01`, hasta: `${mes}-${ultimoDia}` }
}
