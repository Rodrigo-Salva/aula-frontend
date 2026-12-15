import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem } from '~/shared/api/contracts'
import type { LoginCredentials, LoginResponse, SchoolBrand, User } from '../domain/auth.types'

export function createAuthRepository(api: ApiClient) {
  return {
    branding: () => api.request<ApiItem<SchoolBrand>>('/school'),
    login: (credentials: LoginCredentials) => api.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email: credentials.email, password: credentials.password, device_name: credentials.deviceName || 'navegador' },
    }),
    currentUser: () => api.request<ApiItem<User>>('/auth/me'),
    logout: () => api.request('/auth/logout', { method: 'POST' }),
    forgotPassword: (email: string) => api.request('/auth/forgot-password', { method: 'POST', body: { email } }),
    resetPassword: (body: { email: string, token: string, password: string, password_confirmation: string }) => api.request('/auth/reset-password', { method: 'POST', body }),
    changePassword: (body: { current_password: string, password: string, password_confirmation: string }) => api.request('/auth/password', { method: 'PUT', body }),
  }
}
