import type { ApiValidationError } from '~/shared/api/contracts'

/** Estado compartido para mostrar el detalle de validación dentro del modal activo. */
export function useValidationFeedback() {
  const errors = useState<Record<string, string[]>>('validation-feedback', () => ({}))
  function clear() { errors.value = {} }
  function capture(error: ApiValidationError) { errors.value = error.errors || {} }
  return { errors: readonly(errors), clear, capture }
}
