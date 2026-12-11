import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registrar } from '../api/services'
import { erroresDeFormulario } from '../api/client'
import AuthLayout, { AuthError, AuthField, AuthTitle, PasswordInput, authButton, authInput, authLink } from '../components/AuthLayout'

export default function Registro() {
  const { isLoggedIn } = useAuth()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [aceptaPolitica, setAceptaPolitica] = useState(false)
  const [error, setError] = useState('')
  const [camposError, setCamposError] = useState({})
  const [mensaje, setMensaje] = useState('')
  const [loading, setLoading] = useState(false)

  if (isLoggedIn) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setCamposError({})
    setLoading(true)
    try {
      const data = await registrar({ nombre, correo, contrasena })
      setMensaje(data.mensaje)
    } catch (err) {
      const { general, campos } = erroresDeFormulario(err)
      setError(general)
      setCamposError(campos)
    } finally {
      setLoading(false)
    }
  }

  if (mensaje) {
    return (
      <AuthLayout>
        <AuthTitle title="Cuenta creada">{mensaje}</AuthTitle>
        <Link to="/login" className={`${authButton} inline-flex items-center justify-center`}>
          Ir a iniciar sesión
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <AuthTitle title="Crea tu cuenta">Solo necesitas tu nombre, un correo y una contraseña.</AuthTitle>

      <form onSubmit={handleSubmit}>
        <AuthField label="Nombre" error={camposError.nombre}>
          {(field) => (
            <input
              {...field}
              required
              maxLength={100}
              autoComplete="name"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={authInput}
            />
          )}
        </AuthField>

        <AuthField label="Correo" error={camposError.correo}>
          {(field) => (
            <input
              {...field}
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className={authInput}
            />
          )}
        </AuthField>

        <AuthField label="Contraseña" hint="Entre 12 y 64 caracteres." error={camposError.contrasena}>
          {(field) => (
            <PasswordInput
              {...field}
              required
              minLength={12}
              maxLength={64}
              autoComplete="new-password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
            />
          )}
        </AuthField>

        <label className="mb-6 flex cursor-pointer items-start gap-3 text-sm leading-snug">
          <input
            type="checkbox"
            required
            checked={aceptaPolitica}
            onChange={(e) => setAceptaPolitica(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-billete focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sello"
          />
          <span>Acepto la política de tratamiento de datos personales.</span>
        </label>

        <AuthError>{error}</AuthError>

        <button disabled={loading} className={authButton}>
          {loading ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>

      <p className="mt-8 text-base text-pizarra">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className={authLink}>
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  )
}
