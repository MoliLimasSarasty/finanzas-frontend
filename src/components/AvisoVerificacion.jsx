import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { reenviarVerificacion } from '../api/services'
import { DEMASIADOS_INTENTOS, mensajeDeError } from '../api/client'

// Franja que recuerda confirmar el correo mientras la cuenta está pendiente de verificación.
export default function AvisoVerificacion() {
  const { estadoCuenta } = useAuth()
  const [enviando, setEnviando] = useState(false)
  const [respuesta, setRespuesta] = useState('')

  if (estadoCuenta !== 'PENDIENTE_VERIFICACION') return null

  const reenviar = async () => {
    setEnviando(true)
    setRespuesta('')
    try {
      const data = await reenviarVerificacion()
      setRespuesta(data.mensaje)
    } catch (err) {
      // Un 401 lo resuelve el interceptor (cierra sesión); aquí quedan el 429 y otros fallos.
      setRespuesta(err.response?.status === 429 ? DEMASIADOS_INTENTOS : mensajeDeError(err))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>Aún no confirmas tu correo. Revisa tu bandeja de entrada o pide un enlace nuevo.</p>
        <button
          type="button"
          onClick={reenviar}
          disabled={enviando}
          className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          Reenviar correo
        </button>
      </div>
      <p role="status" className={respuesta ? 'mt-2' : 'sr-only'}>
        {respuesta}
      </p>
    </div>
  )
}
