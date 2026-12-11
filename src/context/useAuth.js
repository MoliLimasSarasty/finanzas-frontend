import { useContext } from 'react'
import { AuthContext } from './authContexto'

// Da acceso a la sesión (usuario, estado de la cuenta, login, logout) desde cualquier componente.
export const useAuth = () => useContext(AuthContext)
