// Formatea un número como pesos colombianos: 4500000 -> "$ 4.500.000"
export const money = (value) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)

// Versión corta para los ejes de los gráficos: 4500000 -> "4,5 M"
export const moneyCorto = (value) =>
  new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 }).format(value)

// 0.459 -> "45,9 %"
export const percent = (value) =>
  `${(value * 100).toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`

// Qué parte de los ingresos queda después de los gastos.
export function textoDeAhorro({ ingresos, balance }) {
  if (ingresos === 0) return 'Sin ingresos registrados'
  if (balance < 0) return 'Gastaste más de lo que ingresaste'
  return `Ahorras el ${percent(balance / ingresos)} de tus ingresos`
}
