// Datos de prueba para desarrollar sin backend.

// Las mismas categorías por defecto que crea el backend.
export const mockCategories = [
  { id: 1, tipo: 'INGRESO', nombre: 'Salario', color: '#2E7D32', icono: 'briefcase', version: 0 },
  { id: 2, tipo: 'INGRESO', nombre: 'Inversiones', color: '#1565C0', icono: 'trending-up', version: 0 },
  { id: 3, tipo: 'INGRESO', nombre: 'Otros Ingresos', color: '#00897B', icono: 'plus-circle', version: 0 },
  { id: 4, tipo: 'GASTO', nombre: 'Seguros', color: '#5E35B1', icono: 'shield', version: 0 },
  { id: 5, tipo: 'GASTO', nombre: 'Tecnología', color: '#3949AB', icono: 'laptop', version: 0 },
  { id: 6, tipo: 'GASTO', nombre: 'Mercado', color: '#43A047', icono: 'shopping-cart', version: 0 },
  { id: 7, tipo: 'GASTO', nombre: 'Aseo', color: '#00ACC1', icono: 'spray-can', version: 0 },
  { id: 8, tipo: 'GASTO', nombre: 'Ropa', color: '#D81B60', icono: 'shirt', version: 0 },
  { id: 9, tipo: 'GASTO', nombre: 'Cafetería', color: '#6D4C41', icono: 'coffee', version: 0 },
  { id: 10, tipo: 'GASTO', nombre: 'Servicios', color: '#FB8C00', icono: 'receipt', version: 0 },
  { id: 11, tipo: 'GASTO', nombre: 'Mascotas', color: '#FDD835', icono: 'dog', version: 0 },
  { id: 12, tipo: 'GASTO', nombre: 'Transporte', color: '#F4511E', icono: 'bus', version: 0 },
  { id: 13, tipo: 'GASTO', nombre: 'Educación', color: '#8E24AA', icono: 'graduation-cap', version: 0 },
]

export const mockDebts = [
  { id: 1, name: 'Tarjeta de crédito', balance: 3200000, annualRate: 0.28, minPayment: 250000 },
  { id: 2, name: 'Crédito de libre inversión', balance: 8500000, annualRate: 0.19, minPayment: 420000 },
  { id: 3, name: 'Crédito vehículo', balance: 7000000, annualRate: 0.14, minPayment: 380000 },
]
