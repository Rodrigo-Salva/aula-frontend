/** Fecha local en formato AAAA-MM-DD. `toISOString()` devuelve la fecha UTC, que en Perú ya es «mañana» desde las 19:00. */
export const todayLocal = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
