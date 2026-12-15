import type { ApiValidationError } from './contracts'

const statusMessages: Record<number, string> = {
  403: 'No tienes permiso para realizar esta operación.',
  404: 'El registro solicitado ya no existe o no está disponible.',
  409: 'La operación entra en conflicto con el estado actual del registro.',
  419: 'La sesión expiró. Vuelve a ingresar.',
  422: 'Revisa los datos ingresados.',
  429: 'Se realizaron demasiados intentos. Espera un momento y vuelve a intentarlo.',
  500: 'Ocurrió un error interno. Inténtalo nuevamente.',
  503: 'El servicio no está disponible temporalmente.',
}

/** Convierte cualquier fallo de $fetch en un error legible y conserva la validación por campo. */
export function normalizeApiError(raw: any): Error & ApiValidationError {
  const statusCode = Number(raw?.response?.status || raw?.statusCode || raw?.status || 0) || undefined
  const payload = (raw?.data || raw?.response?._data || {}) as Partial<ApiValidationError>
  const errors = payload.errors || {}
  const details = [...new Set(Object.values(errors).flat().filter(Boolean))]
  const fallback = statusCode ? statusMessages[statusCode] : undefined
  const heading = payload.message || fallback || (raw?.message?.includes('fetch') ? 'No pudimos conectarnos con el servidor.' : raw?.message) || 'No se pudo completar la solicitud.'
  const extra = details.filter(detail => !heading.includes(detail)).slice(0, 3)
  const message = extra.length ? `${heading}\n${extra.join('\n')}` : heading
  return Object.assign(new Error(message), payload, { message, errors, statusCode })
}
