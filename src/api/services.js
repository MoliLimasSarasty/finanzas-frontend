import client from './client'
import { mesesDelAnio, rangoDelMes } from '../utils/fechas'
import { mockDebts, mockCategories } from '../data/mock'

// Datos de prueba por módulo: true usa el mock, false llama al backend.
// Cada módulo se pasa a false cuando su pantalla se conecta a la API.
// Movimientos, presupuestos y dashboard no tienen datos de prueba: siempre necesitan el backend.
// Deudas (y el simulador, que las usa) no existen en el backend: siguen con mock.
const MOCK = {
  auth: false,
  categorias: false,
  deudas: true,
}

// Versión de la política de tratamiento de datos que acepta el usuario al registrarse.
const VERSION_POLITICA = '1.0'

const fake = (data) => new Promise((resolve) => setTimeout(() => resolve(data), 300))

// "Base de datos" en memoria para el modo de prueba (se reinicia al recargar la página).
let debts = [...mockDebts]
let categories = [...mockCategories]

// ---------- Sesión ----------

// Devuelve { token, nombre, expiraEn, estado }. expiraEn es una fecha ISO-8601 (Instant del backend).
// estado es PENDIENTE_VERIFICACION (aún no confirmó el correo) o ACTIVA.
export async function login(correo, contrasena) {
  if (MOCK.auth) {
    const expiraEn = new Date(Date.now() + 15 * 60 * 1000).toISOString()
    return fake({ token: 'token-de-prueba', nombre: correo.split('@')[0], expiraEn, estado: 'ACTIVA' })
  }
  const { data } = await client.post('/auth/inicio-sesion', { correo, contrasena })
  return {
    token: data.tokenAcceso,
    nombre: data.usuario?.nombre,
    expiraEn: data.expiraEn,
    estado: data.usuario?.estado,
  }
}

// Responde 202 con { mensaje }. La cuenta puede iniciar sesión aunque no haya verificado el correo.
export async function registrar({ nombre, correo, contrasena }) {
  const solicitud = { nombre, correo, contrasena, aceptaPolitica: true, versionPolitica: VERSION_POLITICA }
  if (MOCK.auth) return fake({ mensaje: 'Registro simulado.' })
  const { data } = await client.post('/auth/registro', solicitud)
  return data
}

// Confirma el correo con el token del enlace. Responde 204 sin cuerpo; 400 si el token no sirve.
export async function verificarCorreo(token) {
  if (MOCK.auth) return fake(null)
  await client.post('/auth/verificacion-correo', { token })
}

// Vuelve a enviar el correo de verificación al usuario con sesión. Responde 202 con { mensaje }.
export async function reenviarVerificacion() {
  if (MOCK.auth) return fake({ mensaje: 'Reenvío simulado.' })
  const { data } = await client.post('/auth/verificacion-correo/reenvio')
  return data
}

// ---------- Dashboard ----------

// Reúne lo que muestra el resumen de un mes (AAAA-MM). meses son los doce que terminan en él.
// variacion es el cambio del gasto frente al mes anterior, en porcentaje; null si ese mes no tuvo gastos.
export async function getResumenDelMes(mes) {
  const params = { mes }
  const [resumen, evolucion, ejecucion, categorias] = await Promise.all([
    client.get('/dashboard/resumen', { params }),
    client.get('/dashboard/evolucion', { params }),
    client.get('/presupuestos/ejecucion', { params }),
    getDistribucion(mes),
  ])
  return {
    mes,
    resumen: resumen.data,
    meses: evolucion.data.meses,
    variacion: evolucion.data.variacionMesAnterior,
    ejecucion: ejecucion.data,
    categorias,
  }
}

// Reúne lo que muestra el resumen de un año. El backend no tiene consultas anuales: se pide la
// evolución que termina en diciembre y la distribución de cada mes, y se suman aquí.
export async function getResumenDelAnio(anio) {
  const meses = mesesDelAnio(anio)
  const pedirEvolucion = (a) => client.get('/dashboard/evolucion', { params: { mes: `${a}-12` } })
  const [actual, anterior, distribuciones] = await Promise.all([
    pedirEvolucion(anio),
    pedirEvolucion(anio - 1),
    Promise.all(meses.map((mes) => getDistribucion(mes, true))),
  ])
  const sumar = (lista, campo) => lista.reduce((suma, m) => suma + m[campo], 0)
  const delAnio = actual.data.meses.slice(0, meses.length)
  return {
    anio,
    meses: delAnio,
    ingresos: sumar(delAnio, 'ingresos'),
    gastos: sumar(delAnio, 'gastos'),
    gastosAnioAnterior: sumar(anterior.data.meses.slice(0, meses.length), 'gastos'), // los mismos meses
    categorias: sumarPorCategoria(distribuciones),
  }
}

// Une las distribuciones de varios meses en una por categoría, de mayor a menor gasto, y cuenta
// en cuántos meses tuvo límite y en cuántos lo superó.
function sumarPorCategoria(distribuciones) {
  const porId = new Map()
  for (const { categoriaId, nombre, color, icono, total, limite } of distribuciones.flat()) {
    const c = porId.get(categoriaId) ?? { categoriaId, nombre, color, icono, total: 0, mesesConLimite: 0, mesesExcedidos: 0 }
    c.total += total
    if (limite !== null) c.mesesConLimite += 1
    if (limite !== null && total > limite) c.mesesExcedidos += 1
    porId.set(categoriaId, c)
  }
  return [...porId.values()].sort((a, b) => b.total - a.total)
}

// ---------- Movimientos (ingresos y gastos) ----------

// Cada movimiento es { id, tipo, importe, fecha, categoriaId, descripcion, comercio, lineas, estado, version, ... }.
// En un ingreso la categoría va en categoriaId; en un gasto, en cada línea.

const TAMANO_MAXIMO = 100 // el mayor tamaño de página que admite el backend

// Pide todas las páginas. Los anulados se descartan porque no cuentan en los totales del backend.
async function buscarMovimientos(filtros) {
  const movimientos = []
  let pagina = 0
  let totalPaginas
  do {
    const { data } = await client.get('/movimientos', { params: { ...filtros, pagina, tamano: TAMANO_MAXIMO } })
    movimientos.push(...data.contenido)
    totalPaginas = data.totalPaginas
    pagina += 1
  } while (pagina < totalPaginas)
  return movimientos.filter((m) => m.estado !== 'ANULADO')
}

// mes va siempre como AAAA-MM.
export const getIngresos = (mes) => buscarMovimientos({ tipo: 'INGRESO', ...rangoDelMes(mes) })

export const getGastosDeComercio = (comercioId, mes) =>
  buscarMovimientos({ tipo: 'GASTO', comercioId, ...rangoDelMes(mes) })

// Productos (líneas de gasto) del mes, del más reciente al más antiguo: el backend ya ordena así los
// gastos. A cada producto se le añaden la fecha y el comercio de su gasto.
export async function getProductosDelMes(mes) {
  const gastos = await buscarMovimientos({ tipo: 'GASTO', ...rangoDelMes(mes) })
  return gastos.flatMap((g) => g.lineas.map((l) => ({ ...l, fecha: g.fecha, comercio: g.comercio })))
}

export async function crearIngreso({ importe, fecha, categoriaId, descripcion }) {
  const { data } = await client.post('/movimientos', { tipo: 'INGRESO', importe, fecha, categoriaId, descripcion })
  return data
}

export async function sugerirCategoria({ descripcion, comercio, importe, tipo }) {
  const params = { descripcion, importe, tipo }
  if (comercio?.trim()) params.comercio = comercio.trim()
  const { data } = await client.get('/movimientos/sugerencia', { params })
  return data
}

export async function sugerirCategoriasEnLote(elementos) {
  if (!Array.isArray(elementos) || elementos.length < 1 || elementos.length > 50) {
    throw new Error('El lote debe contener entre 1 y 50 movimientos.')
  }

  const claves = new Set()
  for (const elemento of elementos) {
    if (!elemento.clave || claves.has(elemento.clave)) {
      throw new Error('Cada movimiento del lote debe tener una clave única.')
    }
    claves.add(elemento.clave)
  }

  const solicitud = {
    elementos: elementos.map(({ clave, descripcion, comercio, nit, importe, tipo }) => ({
      clave,
      descripcion,
      ...(comercio ? { comercio } : {}),
      nit: nit ?? null,
      importe,
      tipo,
    })),
  }
  const { data } = await client.post('/movimientos/sugerencias', solicitud)
  const resultadosPorClave = new Map(data.resultados.map((resultado) => [resultado.clave, resultado]))
  return elementos.map(({ clave }) => resultadosPorClave.get(clave) ?? null)
}

// El importe no se envía: el backend suma las líneas. Si el comercio es nuevo, se crea con la
// categoría de la primera línea; si ya existe, el backend ignora categoriaComercioId.
export async function crearGasto({ fecha, comercio, lineas }) {
  const gasto = { tipo: 'GASTO', fecha, comercio, categoriaComercioId: lineas[0].categoriaId, lineas }
  const { data } = await client.post('/movimientos', gasto)
  return data
}

// Solo cambian los campos enviados. Si se envían líneas, reemplazan a todas las anteriores.
// version es la que se leyó al listar: si otra edición la cambió, el backend responde 409.
export async function editarMovimiento(id, cambios) {
  const { data } = await client.patch(`/movimientos/${id}`, cambios)
  return data
}

export async function eliminarMovimiento(id) {
  await client.delete(`/movimientos/${id}`)
}

// Comercios del usuario, para sugerirlos al escribir: { id, nombre, categoriaId, version }.
export async function getComercios() {
  const { data } = await client.get('/comercios')
  return data
}

// Comercios con compras en el mes, de mayor a menor gasto. El backend devuelve también los que no tienen.
export async function getComerciosDelMes(mes) {
  const { data } = await client.get('/comercios', { params: { mes } })
  return data.filter((c) => c.numeroMovimientos > 0).sort((a, b) => b.totalMes - a.totalMes)
}

// Gasto del mes por categoría, de mayor a menor. participacion es un porcentaje de 0 a 100.
// Con incluirVacias llegan también las categorías sin gasto en el mes.
export async function getDistribucion(mes, incluirVacias = false) {
  const { data } = await client.get('/dashboard/distribucion', { params: { mes, incluirVacias } })
  return data
}

// Productos del mes de una categoría: { total, lineas: [{ movimientoId, fecha, comercio, descripcion, valorTotal }] }.
export async function getDetalleDeCategoria(categoriaId, mes) {
  const { data } = await client.get(`/dashboard/categorias/${categoriaId}/detalle`, { params: { mes } })
  return data
}

// ---------- Categorías ----------

// Cada categoría es { id, tipo, nombre, color, icono, version }. tipo es INGRESO o GASTO.
// La primera consulta de un usuario crea sus categorías por defecto en el backend.
export async function getCategories(tipo) {
  if (MOCK.categorias) return fake(tipo ? categories.filter((c) => c.tipo === tipo) : categories)
  const config = tipo ? { params: { tipo } } : undefined
  const { data } = await client.get('/categorias', config)
  return data
}

// El backend rechaza campos desconocidos: se envían solo los del contrato.
export async function createCategory({ tipo, nombre, color, icono }) {
  if (MOCK.categorias) {
    const created = { id: Date.now(), tipo, nombre, color, icono, version: 0 }
    categories = [...categories, created]
    return fake(created)
  }
  const { data } = await client.post('/categorias', { tipo, nombre, color, icono })
  return data
}

// version es la que se leyó al listar: si otra edición la cambió, el backend responde 409.
export async function updateCategory(id, { nombre, color, icono, version }) {
  if (MOCK.categorias) {
    const old = categories.find((c) => c.id === id)
    const updated = { ...old, nombre, color, icono, version: version + 1 }
    categories = categories.map((c) => (c.id === id ? updated : c))
    return fake(updated)
  }
  const { data } = await client.patch(`/categorias/${id}`, { nombre, color, icono, version })
  return data
}

// Responde 409 si la categoría está en uso.
export async function deleteCategory(id) {
  if (MOCK.categorias) {
    categories = categories.filter((c) => c.id !== id)
    return fake(null)
  }
  await client.delete(`/categorias/${id}`)
}

// ---------- Deudas ----------

export async function getDebts() {
  if (MOCK.deudas) return fake(debts)
  const { data } = await client.get('/debts')
  return data
}

export async function createDebt(debt) {
  if (MOCK.deudas) {
    const created = { ...debt, id: Date.now() }
    debts = [...debts, created]
    return fake(created)
  }
  const { data } = await client.post('/debts', debt)
  return data
}

export async function updateDebt(id, debt) {
  if (MOCK.deudas) {
    const updated = { ...debt, id }
    debts = debts.map((d) => (d.id === id ? updated : d))
    return fake(updated)
  }
  const { data } = await client.put(`/debts/${id}`, debt)
  return data
}

export async function deleteDebt(id) {
  if (MOCK.deudas) {
    debts = debts.filter((d) => d.id !== id)
    return fake(null)
  }
  await client.delete(`/debts/${id}`)
}

// ---------- Presupuestos ----------

// Reúne lo que muestra la pantalla de un mes (AAAA-MM). La ejecución trae los totales y lo gastado,
// pero no el id ni la version, que hacen falta para editar: se toman de la lista de presupuestos.
// sinPresupuesto son las categorías con gasto y sin límite ese mes.
export async function getPresupuestosDelMes(mes) {
  const [lista, ejecucion, distribucion] = await Promise.all([
    client.get('/presupuestos', { params: { mes } }),
    client.get('/presupuestos/ejecucion', { params: { mes } }),
    getDistribucion(mes),
  ])
  const porCategoria = new Map(lista.data.map((p) => [p.categoriaId, p]))
  return {
    mes,
    totalPresupuestado: ejecucion.data.totalPlanificado,
    totalGastado: ejecucion.data.totalEjecutadoPresupuestado,
    presupuestos: ejecucion.data.categorias
      .filter((e) => porCategoria.has(e.categoriaId))
      .map((e) => ({ ...e, id: porCategoria.get(e.categoriaId).id, version: porCategoria.get(e.categoriaId).version })),
    sinPresupuesto: distribucion.filter((c) => c.limite === null),
  }
}

// Responde 409 si la categoría ya tiene presupuesto ese mes.
export async function crearPresupuesto({ categoriaId, mes, limite }) {
  const { data } = await client.post('/presupuestos', { categoriaId, mes, limite })
  return data
}

// version es la que se leyó al listar: si otra edición la cambió, el backend responde 409.
export async function cambiarLimite(id, { limite, version }) {
  const { data } = await client.patch(`/presupuestos/${id}`, { limite, version })
  return data
}

export async function eliminarPresupuesto(id) {
  await client.delete(`/presupuestos/${id}`)
}

// Responde { creados, omitidos }. Los que ya existen en el destino se omiten, sin sobrescribirlos.
export async function copiarPresupuestos(mesOrigen, mesDestino) {
  const { data } = await client.post('/presupuestos/copia', { mesOrigen, mesDestino })
  return data
}
