import { normalizeApiError } from '~/shared/api/errors'
import { authCookieOptions } from '~/shared/security/authCookie'
import { attachRequestId } from '~/shared/security/requestTracing'
import type { PlatformAdmin, PlatformSchool, PlatformSchoolPayload } from '../domain/platform.types'

export function createPlatformRepository() {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('aula_platform_token', authCookieOptions())
  const validation = useValidationFeedback()

  async function request<T>(path: string, options: Parameters<typeof $fetch<T>>[1] = {}) {
    if (String(options.method || 'GET').toUpperCase() !== 'GET') validation.clear()
    const headers = new Headers(options.headers as HeadersInit | undefined)
    headers.set('Accept', 'application/json')
    attachRequestId(headers)
    if (token.value) headers.set('Authorization', `Bearer ${token.value}`)
    try { return await $fetch<T>(path, { baseURL: config.public.platformApiBase, ...options, headers }) }
    catch (error: any) {
      const normalized = normalizeApiError(error)
      validation.capture(normalized)
      if (normalized.statusCode === 401) {
        token.value = null
        if (import.meta.client && window.location.pathname !== '/platform/login') await navigateTo('/platform/login')
      }
      throw normalized
    }
  }

  return {
    token,
    login: (email: string, password: string, twoFactorCode?: string) => request<{ data: { token: string, user: PlatformAdmin } }>('/auth/login', { method: 'POST', body: { email, password, device_name: 'panel-central', two_factor_code: twoFactorCode || undefined } }),
    me: () => request<{ data: PlatformAdmin }>('/auth/me'),
    logout: () => request('/auth/logout', { method: 'POST' }),
    setupTwoFactor: (currentPassword: string) => request<{ data: { secret: string, provisioning_uri: string } }>('/auth/two-factor/setup', { method: 'POST', body: { current_password: currentPassword } }),
    confirmTwoFactor: (code: string) => request<{ data: { recovery_codes: string[] } }>('/auth/two-factor/confirm', { method: 'POST', body: { code } }),
    disableTwoFactor: (body: { current_password: string, code: string }) => request('/auth/two-factor', { method: 'DELETE', body }),
    schools: (page = 1) => request<{ data: { data: PlatformSchool[], current_page: number, last_page: number, total: number } }>('/schools', { query: { page } }),
    createSchool: (body: PlatformSchoolPayload) => request<{ data: PlatformSchool }>('/schools', { method: 'POST', body }),
    updateSchool: (id: number, body: Pick<PlatformSchoolPayload, 'name' | 'slug' | 'timezone' | 'accent'> & { limits?: Record<string, number> }) => request<{ data: PlatformSchool }>(`/schools/${id}`, { method: 'PUT', body }),
    status: (id: number, status: PlatformSchool['status']) => request<{ data: PlatformSchool }>(`/schools/${id}/status`, { method: 'PATCH', body: { status } }),
  }
}
