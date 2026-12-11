import { createContext, useContext, useState } from 'react'
import { login as loginRequest } from '../api/services'

// El "contexto" permite que cualquier componente sepa si hay sesión iniciada.
const AuthContext = createContext(null)

// Borra la sesión guardada en el navegador.
function borrarSesion() {
  localStorage.removeItem('token')
  localStorage.removeItem('userName')
  localStorage.removeItem('expiraEn')
  localStorage.removeItem('estadoCuenta')
}

// El token dura 15 minutos y el backend no lo renueva. Al abrir la app, si ya caducó,
// se trata como sesión cerrada para no mostrar pantallas que fallarían con 401.
function tokenGuardado() {
  const token = localStorage.getItem('token')
  const caducidad = Date.parse(localStorage.getItem('expiraEn') ?? '')
  if (token && caducidad <= Date.now()) {
    borrarSesion()
    return null
  }
  return token
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(tokenGuardado)
  const [userName, setUserName] = useState(() => localStorage.getItem('userName'))
  // PENDIENTE_VERIFICACION o ACTIVA, según lo que devolvió el inicio de sesión.
  const [estadoCuenta, setEstadoCuenta] = useState(() => localStorage.getItem('estadoCuenta'))

  const login = async (correo, contrasena) => {
    const data = await loginRequest(correo, contrasena)
    localStorage.setItem('token', data.token)
    localStorage.setItem('userName', data.nombre)
    localStorage.setItem('expiraEn', data.expiraEn)
    localStorage.setItem('estadoCuenta', data.estado)
    setToken(data.token)
    setUserName(data.nombre)
    setEstadoCuenta(data.estado)
  }

  // El backend no tiene cierre de sesión: basta con olvidar el token.
  const logout = () => {
    borrarSesion()
    setToken(null)
    setUserName(null)
    setEstadoCuenta(null)
  }

  // Tras verificar el correo con la sesión abierta, la cuenta pasa a ACTIVA sin volver a entrar.
  const marcarCorreoVerificado = () => {
    if (!token) return
    localStorage.setItem('estadoCuenta', 'ACTIVA')
    setEstadoCuenta('ACTIVA')
  }

  return (
    <AuthContext.Provider
      value={{ isLoggedIn: !!token, userName, estadoCuenta, login, logout, marcarCorreoVerificado }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
