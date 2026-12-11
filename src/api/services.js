import client from './client'
import { mockSummary, mockTransactions, mockDebts, mockCategories, mockBudgets } from '../data/mock'

// Datos de prueba por módulo: true usa el mock, false llama al backend.
// Cada módulo se pasa a false cuando su pantalla se conecta a la API.
// Deudas (y el simulador, que las usa) no existen en el backend: siguen con mock.
const MOCK = {
  auth: false,
  categorias: true,
  movimientos: true,
  presupuestos: true,
  dashboard: true,
  deudas: true,
}

// Versión de la política de tratamiento de datos que acepta el usuario al registrarse.
const VERSION_POLITICA = '1.0'

const fake = (data) => new Promise((resolve) => setTimeout(() => resolve(data), 300))

// "Base de datos" en memoria para el modo de prueba (se reinicia al recargar la página).
let transactions = [...mockTransactions]
let debts = [...mockDebts]
let categories = [...mockCategories]
let budgets = [...mockBudgets]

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

export async function getSummary() {
  if (MOCK.dashboard) return fake(mockSummary)
  const { data } = await client.get('/dashboard/summary')
  return data
}

// ---------- Movimientos (ingresos y gastos) ----------

export async function getTransactions() {
  if (MOCK.movimientos) return fake(transactions)
  const { data } = await client.get('/transactions')
  return data
}

export async function createTransaction(transaction) {
  if (MOCK.movimientos) {
    const created = { ...transaction, id: Date.now() }
    transactions = [...transactions, created]
    return fake(created)
  }
  const { data } = await client.post('/transactions', transaction)
  return data
}

export async function updateTransaction(id, transaction) {
  if (MOCK.movimientos) {
    const updated = { ...transaction, id }
    transactions = transactions.map((t) => (t.id === id ? updated : t))
    return fake(updated)
  }
  const { data } = await client.put(`/transactions/${id}`, transaction)
  return data
}

export async function deleteTransaction(id) {
  if (MOCK.movimientos) {
    transactions = transactions.filter((t) => t.id !== id)
    return fake(null)
  }
  await client.delete(`/transactions/${id}`)
}

// ---------- Categorías ----------

export async function getCategories() {
  if (MOCK.categorias) return fake(categories)
  const { data } = await client.get('/categories')
  return data
}

export async function createCategory(category) {
  if (MOCK.categorias) {
    const created = { ...category, id: Date.now() }
    categories = [...categories, created]
    return fake(created)
  }
  const { data } = await client.post('/categories', category)
  return data
}

export async function updateCategory(id, category) {
  if (MOCK.categorias) {
    const old = categories.find((c) => c.id === id)
    const updated = { ...category, id }
    categories = categories.map((c) => (c.id === id ? updated : c))
    // Si cambió el nombre, los movimientos de esa categoría también se actualizan.
    transactions = transactions.map((t) =>
      t.type === old.type && t.category === old.name ? { ...t, category: updated.name } : t,
    )
    // Y el presupuesto de esa categoría (solo existen para gastos).
    if (old.type === 'EXPENSE') {
      budgets = budgets.map((b) => (b.category === old.name ? { ...b, category: updated.name } : b))
    }
    return fake(updated)
  }
  const { data } = await client.put(`/categories/${id}`, category)
  return data
}

export async function deleteCategory(id) {
  if (MOCK.categorias) {
    const old = categories.find((c) => c.id === id)
    categories = categories.filter((c) => c.id !== id)
    // Si la categoría tenía presupuesto, también se elimina.
    if (old?.type === 'EXPENSE') budgets = budgets.filter((b) => b.category !== old.name)
    return fake(null)
  }
  await client.delete(`/categories/${id}`)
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

export async function getBudgets() {
  if (MOCK.presupuestos) return fake(budgets)
  const { data } = await client.get('/budgets')
  return data
}

export async function createBudget(budget) {
  if (MOCK.presupuestos) {
    const created = { ...budget, id: Date.now() }
    budgets = [...budgets, created]
    return fake(created)
  }
  const { data } = await client.post('/budgets', budget)
  return data
}

export async function updateBudget(id, budget) {
  if (MOCK.presupuestos) {
    const updated = { ...budget, id }
    budgets = budgets.map((b) => (b.id === id ? updated : b))
    return fake(updated)
  }
  const { data } = await client.put(`/budgets/${id}`, budget)
  return data
}

export async function deleteBudget(id) {
  if (MOCK.presupuestos) {
    budgets = budgets.filter((b) => b.id !== id)
    return fake(null)
  }
  await client.delete(`/budgets/${id}`)
}
