import { normalizeApiError } from '~/shared/api/errors'
import { authCookieOptions } from '~/shared/security/authCookie'
import { attachRequestId } from '~/shared/security/requestTracing'

/** Adaptador HTTP único: URL base, token, errores y expiración de sesión. */
export function useApiClient() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('aula_token', authCookieOptions())
  const validation = useValidationFeedback()

  async function request<T>(path: string, options: Parameters<typeof $fetch<T>>[1] = {}): Promise<T> {
    if (String(options.method || 'GET').toUpperCase() !== 'GET') validation.clear()
    const headers = new Headers(options.headers as HeadersInit | undefined)
    headers.set('Accept', 'application/json')
    attachRequestId(headers)
    if (config.public.schoolSlug) headers.set('X-School', config.public.schoolSlug)
    if (token.value) headers.set('Authorization', `Bearer ${token.value}`)

    try {
      return await $fetch<T>(path, { baseURL: config.public.apiBase, ...options, headers })
    }
    catch (error: any) {
      const status = error?.response?.status || error?.statusCode
      if (status === 401) {
        token.value = null
        if (import.meta.client && window.location.pathname !== '/login') await navigateTo('/login')
      }
      const normalized = normalizeApiError(error)
      validation.capture(normalized)
      throw normalized
    }
  }

  return { request }
}

export type ApiClient = ReturnType<typeof useApiClient>
