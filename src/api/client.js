import axios from 'axios'

// Cliente HTTP único para hablar con el backend.
// Todas las rutas empiezan por /api/v1 (ver proxy en vite.config.js).
const client = axios.create({ baseURL: '/api/v1' })

// Antes de cada petición, adjunta el token JWT si el usuario inició sesión.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Rutas que no necesitan sesión. En ellas un 401 no significa "sesión caducada"
// (por ejemplo, en el inicio de sesión significa "correo o contraseña incorrectos").
const RUTAS_PUBLICAS = ['/auth/registro', '/auth/inicio-sesion', '/auth/verificacion-correo', '/auth/renovar']

// Si una ruta protegida responde 401 (token vencido o inválido), cerramos sesión.
// El reenvío del correo de verificación es protegido: también cierra sesión con un 401.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const esRutaPublica = RUTAS_PUBLICAS.includes(error.config?.url)
    if (error.response?.status === 401 && !esRutaPublica) {
      localStorage.removeItem('token')
      localStorage.removeItem('userName')
      localStorage.removeItem('expiraEn')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

// Mensaje fijo para el 429 (cuenta o IP bloqueada temporalmente por demasiados intentos).
export const DEMASIADOS_INTENTOS = 'Demasiados intentos. Espera unos minutos y vuelve a intentarlo.'

// Extrae un mensaje legible de un error del backend (application/problem+json).
export function mensajeDeError(error, porDefecto = 'Ocurrió un error. Inténtalo de nuevo.') {
  const problema = error?.response?.data
  return problema?.errores?.[0]?.mensaje || problema?.detail || porDefecto
}

// Convierte errores[] del backend en { campo: mensaje } para mostrar cada error junto a su campo.
export function erroresPorCampo(error) {
  const errores = error?.response?.data?.errores ?? []
  return Object.fromEntries(errores.map((e) => [e.campo, e.mensaje]))
}

// Separa un error de formulario en el mensaje general y los errores de cada campo.
// 429: mensaje fijo de espera. 400 con errores[]: "Revisa los campos indicados." arriba y cada error en su campo.
export function erroresDeFormulario(error, porDefecto) {
  if (error?.response?.status === 429) return { general: DEMASIADOS_INTENTOS, campos: {} }
  const campos = erroresPorCampo(error)
  const general = Object.keys(campos).length
    ? error.response.data.detail || porDefecto
    : mensajeDeError(error, porDefecto)
  return { general, campos }
}

export default client
