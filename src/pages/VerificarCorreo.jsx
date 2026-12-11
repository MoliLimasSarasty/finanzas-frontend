import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { verificarCorreo } from '../api/services'
import { mensajeDeError } from '../api/client'
import AuthLayout, { AuthTitle, authButton } from '../components/AuthLayout'

const ENLACE_NO_VALIDO = 'El enlace de verificación no es válido o ha caducado. Inicia sesión y pide uno nuevo.'

// Una petición por visita a la página. En desarrollo, React StrictMode ejecuta el efecto dos veces:
// la segunda vez reutiliza la petición ya enviada, porque el código del enlace solo sirve una vez.
const verificaciones = new Map()

// Lee el código del fragmento (#token=...) y lo quita de la barra de direcciones,
// para que no quede en el historial ni se comparta por error al copiar la URL.
function tomarTokenDelEnlace() {
  const token = new URLSearchParams(window.location.hash.slice(1)).get('token')
  if (window.location.hash) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }
  return token
}

export default function VerificarCorreo() {
  const { isLoggedIn, marcarCorreoVerificado } = useAuth()
  const location = useLocation()
  const [estado, setEstado] = useState('verificando') // 'verificando' | 'verificado' | 'error'
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    let activo = true
    let peticion = verificaciones.get(location.key)
    if (!peticion) {
      const token = tomarTokenDelEnlace()
      peticion = token ? verificarCorreo(token) : Promise.reject(new Error('Enlace sin código'))
      verificaciones.set(location.key, peticion)
    }
    peticion.then(
      () => {
        if (!activo) return
        marcarCorreoVerificado()
        setEstado('verificado')
      },
      (err) => {
        if (!activo) return
        setMensaje(mensajeDeError(err, ENLACE_NO_VALIDO))
        setEstado('error')
      },
    )
    return () => {
      activo = false
    }
    // Solo depende de la visita: marcarCorreoVerificado cambia en cada render del contexto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key])

  const botonClass = `${authButton} inline-flex items-center justify-center`

  if (estado === 'verificando') {
    return (
      <AuthLayout>
        <div role="status">
          <AuthTitle title="Verificando tu correo" />
        </div>
      </AuthLayout>
    )
  }

  if (estado === 'verificado') {
    return (
      <AuthLayout>
        <div role="status">
          <AuthTitle title="Correo verificado">
            {isLoggedIn ? 'Tu cuenta ya está activa.' : 'Ya puedes iniciar sesión.'}
          </AuthTitle>
        </div>
        {isLoggedIn ? (
          <Link to="/" className={botonClass}>
            Ir al inicio
          </Link>
        ) : (
          <Link to="/login" className={botonClass}>
            Ir a iniciar sesión
          </Link>
        )}
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div role="alert">
        <AuthTitle title="No pudimos verificar tu correo">{mensaje}</AuthTitle>
      </div>
      <Link to="/login" className={botonClass}>
        Ir a iniciar sesión
      </Link>
    </AuthLayout>
  )
}
