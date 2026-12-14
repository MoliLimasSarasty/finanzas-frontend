import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { mesCorto, nombreDelMes } from '../utils/fechas'
import { money, moneyCorto } from '../utils/format'

// Ingresos y gastos de los últimos meses, con los mismos datos en tabla.
export default function IngresosYGastos({ meses }) {
  return (
    <>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={meses} barGap={2}>
          <CartesianGrid stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="mes" tickFormatter={mesCorto} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis tickFormatter={moneyCorto} width={60} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip formatter={(v) => money(v)} labelFormatter={nombreDelMes} cursor={{ fill: '#f1f5f9' }} itemStyle={{ color: '#334155' }} />
          <Legend itemSorter={null} iconSize={10} formatter={(texto) => <span className="text-sm text-slate-600">{texto}</span>} />
          <Bar dataKey="ingresos" name="Ingresos" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          <Bar dataKey="gastos" name="Gastos" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-emerald-700">Ver en tabla</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-right tabular-nums">
            <thead className="text-slate-500">
              <tr>
                <th className="py-1 text-left font-medium">Mes</th>
                <th className="py-1 font-medium">Ingresos</th>
                <th className="py-1 font-medium">Gastos</th>
                <th className="py-1 font-medium">Balance</th>
              </tr>
            </thead>
            <tbody>
              {meses.map((m) => (
                <tr key={m.mes} className="border-t border-slate-100">
                  <td className="py-1 text-left">{nombreDelMes(m.mes)}</td>
                  <td className="py-1">{money(m.ingresos)}</td>
                  <td className="py-1">{money(m.gastos)}</td>
                  <td className="py-1">{money(m.ingresos - m.gastos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  )
}
