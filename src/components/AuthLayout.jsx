import { useId, useState } from 'react'
import Guilloche from './Guilloche'

// Estructura común de Login y Registro: panel de marca + formulario.
export default function AuthLayout({ children }) {
  return (
    <div className="auth min-h-screen bg-papel font-marca text-tinta md:grid md:grid-cols-[minmax(0,11fr)_minmax(0,13fr)]">
      <aside className="relative overflow-hidden bg-billete text-papel">
        <Guilloche className="pointer-events-none absolute top-1/2 left-full h-[min(115%,62rem)] w-auto -translate-x-[52%] -translate-y-[58%] text-[#8FC1A9] max-md:top-0 max-md:h-[420px] max-md:-translate-x-[70%]" />

        <div className="relative flex h-full flex-col justify-between gap-16 px-6 py-6 md:px-12 md:py-10">
          <p className="text-xl font-extrabold tracking-[-0.03em]">SmartKash</p>

          <p className="hidden max-w-[15ch] text-[clamp(2.25rem,3.4vw,3.4rem)] leading-[1.06] font-bold tracking-[-0.025em] text-balance md:block">
            Sabe cuánto debes, cuánto te queda y a dónde va tu dinero.
          </p>

          <p className="hidden max-w-[42ch] text-base leading-relaxed text-papel/75 md:block">
            Registra ingresos y gastos, fija presupuestos por categoría y sigue el pago de cada deuda hasta saldarla.
          </p>
        </div>
      </aside>

      <main className="flex items-start px-6 py-10 md:items-center md:px-16 md:py-12">
        <div className="w-full max-w-[22rem]">{children}</div>
      </main>
    </div>
  )
}

export const authInput =
  'h-12 w-full rounded-md border border-linea bg-white px-3.5 text-base text-tinta transition-[border-color,box-shadow] duration-150 placeholder:text-pizarra/60 focus:border-billete focus:ring-3 focus:ring-sello/30 focus:outline-none'

export const authButton =
  'h-12 w-full rounded-md bg-billete font-semibold text-papel transition-colors duration-150 hover:bg-[#165443] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sello disabled:cursor-wait disabled:opacity-70'

export const authLink =
  'font-semibold text-billete underline decoration-linea decoration-2 underline-offset-4 hover:decoration-billete focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sello'

export function AuthTitle({ title, children }) {
  return (
    <header className="mb-8">
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em]">{title}</h1>
      {children && <p className="mt-2 text-base text-pizarra">{children}</p>}
    </header>
  )
}

// Campo con etiqueta asociada y, opcionalmente, una ayuda y un error debajo.
export function AuthField({ label, hint, error, children }) {
  const id = useId()
  const hintId = hint ? `${id}-ayuda` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className="mb-5">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-pizarra">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-alerta">
          {error}
        </p>
      )}
    </div>
  )
}

// Contraseña con botón para mostrarla: útil cuando se exigen 12 caracteres o más.
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className={`${authInput} pr-20`} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-pressed={visible}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded px-2 py-1 text-sm font-medium text-pizarra hover:text-billete focus-visible:outline-2 focus-visible:outline-sello"
      >
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}

export function AuthError({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="mb-5 border-l-3 border-alerta py-1 pl-3 text-sm text-alerta">
      {children}
    </p>
  )
}
