import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { mensajeDeError } from '../api/client'
import AuthLayout, { AuthError, AuthField, AuthTitle, PasswordInput, authButton, authInput, authLink } from '../components/AuthLayout'

export default function Login() {
  const { login, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isLoggedIn) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault() // evita que el navegador recargue la página
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      // 401: credenciales incorrectas; 429: demasiados intentos. El backend explica el motivo.
      setError(mensajeDeError(err, 'Correo o contraseña incorrectos'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <AuthTitle title="Inicia sesión">Entra con el correo de tu cuenta.</AuthTitle>

      <form onSubmit={handleSubmit}>
        <AuthField label="Correo">
          {(field) => (
            <input
              {...field}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={authInput}
            />
          )}
        </AuthField>

        <AuthField label="Contraseña">
          {(field) => (
            <PasswordInput
              {...field}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}
        </AuthField>

        <AuthError>{error}</AuthError>

        <button disabled={loading} className={`${authButton} mt-2`}>
          {loading ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>

      <p className="mt-8 text-base text-pizarra">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className={authLink}>
          Crea una
        </Link>
      </p>
    </AuthLayout>
  )
}
