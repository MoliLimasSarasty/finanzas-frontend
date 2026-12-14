import { useEffect, useState } from 'react'
import { mensajeDeError } from '../api/client'

// Pide datos con una función de services.js y devuelve { datos, error }.
// datos es null mientras llega la primera respuesta. Al cambiar "recarga" se vuelven a pedir.
export function useCarga(servicio, recarga, argumento1, argumento2) {
  const [estado, setEstado] = useState({ datos: null, error: '' })

  useEffect(() => {
    let vigente = true // evita que una respuesta atrasada pise a la más reciente
    servicio(argumento1, argumento2)
      .then((datos) => vigente && setEstado({ datos, error: '' }))
      .catch((err) => vigente && setEstado({ datos: null, error: mensajeDeError(err, 'No se pudieron cargar los datos.') }))
    return () => {
      vigente = false
    }
  }, [servicio, recarga, argumento1, argumento2])

  return estado
}
