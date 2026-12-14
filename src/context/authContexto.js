import { createContext } from 'react'

// El "contexto" permite que cualquier componente sepa si hay sesión iniciada.
// Vive en su propio archivo para que AuthContext.jsx solo exporte componentes.
export const AuthContext = createContext(null)
