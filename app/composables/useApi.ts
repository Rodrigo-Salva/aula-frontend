import { useApiClient } from '~/core/http/useApiClient'

/** Fachada autoimportada para infraestructura compartida y migración progresiva. */
export function useApi() {
  return useApiClient()
}
