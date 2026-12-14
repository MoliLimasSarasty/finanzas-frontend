import {
  Briefcase, Bus, CirclePlus, Coffee, Dog, Film, Gift, GraduationCap, HeartPulse, House, Laptop,
  PiggyBank, Plane, Receipt, Shield, Shirt, ShoppingCart, SprayCan, Tag, TrendingUp, Utensils,
} from 'lucide-react'

// Iconos que se pueden elegir. La clave es el código que guarda el backend (nombres de Lucide).
// Los 13 primeros son los de las categorías por defecto que crea el backend.
export const ICONOS = {
  briefcase: { Icono: Briefcase, etiqueta: 'Maletín' },
  'trending-up': { Icono: TrendingUp, etiqueta: 'Tendencia al alza' },
  'plus-circle': { Icono: CirclePlus, etiqueta: 'Más' },
  shield: { Icono: Shield, etiqueta: 'Escudo' },
  laptop: { Icono: Laptop, etiqueta: 'Portátil' },
  'shopping-cart': { Icono: ShoppingCart, etiqueta: 'Carrito de compras' },
  'spray-can': { Icono: SprayCan, etiqueta: 'Aerosol' },
  shirt: { Icono: Shirt, etiqueta: 'Camiseta' },
  coffee: { Icono: Coffee, etiqueta: 'Café' },
  receipt: { Icono: Receipt, etiqueta: 'Recibo' },
  dog: { Icono: Dog, etiqueta: 'Perro' },
  bus: { Icono: Bus, etiqueta: 'Autobús' },
  'graduation-cap': { Icono: GraduationCap, etiqueta: 'Birrete' },
  house: { Icono: House, etiqueta: 'Casa' },
  utensils: { Icono: Utensils, etiqueta: 'Cubiertos' },
  'heart-pulse': { Icono: HeartPulse, etiqueta: 'Salud' },
  gift: { Icono: Gift, etiqueta: 'Regalo' },
  plane: { Icono: Plane, etiqueta: 'Avión' },
  film: { Icono: Film, etiqueta: 'Película' },
  'piggy-bank': { Icono: PiggyBank, etiqueta: 'Alcancía' },
  tag: { Icono: Tag, etiqueta: 'Etiqueta' },
}

// Colores que se pueden elegir: los mismos de las categorías por defecto.
export const COLORES = [
  { valor: '#2E7D32', etiqueta: 'Verde oscuro' },
  { valor: '#43A047', etiqueta: 'Verde' },
  { valor: '#00897B', etiqueta: 'Verde azulado' },
  { valor: '#00ACC1', etiqueta: 'Cian' },
  { valor: '#1565C0', etiqueta: 'Azul' },
  { valor: '#3949AB', etiqueta: 'Índigo' },
  { valor: '#5E35B1', etiqueta: 'Violeta' },
  { valor: '#8E24AA', etiqueta: 'Morado' },
  { valor: '#D81B60', etiqueta: 'Rosa' },
  { valor: '#F4511E', etiqueta: 'Naranja rojizo' },
  { valor: '#FB8C00', etiqueta: 'Naranja' },
  { valor: '#FDD835', etiqueta: 'Amarillo' },
  { valor: '#6D4C41', etiqueta: 'Café' },
]

// Aspecto de una categoría que no tiene color o icono, o cuyo icono no conocemos.
export const ICONO_POR_DEFECTO = 'tag'
export const COLOR_POR_DEFECTO = '#64748B'
