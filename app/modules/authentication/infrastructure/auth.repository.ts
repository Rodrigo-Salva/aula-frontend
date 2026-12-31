import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem } from '~/shared/api/contracts'
import type { AuthSession, LoginCredentials, LoginResponse, SchoolBrand, User } from '../domain/auth.types'

export function createAuthRepository(api: ApiClient) {
  return {
    branding: () => api.request<ApiItem<SchoolBrand>>('/school'),
    logo: () => api.request<Blob>('/school/logo', { responseType: 'blob' }),
    login: (credentials: LoginCredentials) => api.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { email: credentials.email, password: credentials.password, device_name: credentials.deviceName || 'navegador', two_factor_code: credentials.twoFactorCode || undefined },
    }),
    currentUser: () => api.request<ApiItem<User>>('/auth/me'),
    sessions: () => api.request<ApiItem<AuthSession[]>>('/auth/sessions'),
    revokeSession: (id: number) => api.request(`/auth/sessions/${id}`, { method: 'DELETE' }),
    revokeOtherSessions: () => api.request('/auth/sessions', { method: 'DELETE' }),
    setupTwoFactor: (currentPassword: string) => api.request<ApiItem<{ secret: string, provisioning_uri: string }>>('/auth/two-factor/setup', { method: 'POST', body: { current_password: currentPassword } }),
    confirmTwoFactor: (code: string) => api.request<ApiItem<{ recovery_codes: string[] }>>('/auth/two-factor/confirm', { method: 'POST', body: { code } }),
    disableTwoFactor: (body: { current_password: string, code: string }) => api.request('/auth/two-factor', { method: 'DELETE', body }),
    logout: () => api.request('/auth/logout', { method: 'POST' }),
    forgotPassword: (email: string) => api.request('/auth/forgot-password', { method: 'POST', body: { email } }),
    resetPassword: (body: { email: string, token: string, password: string, password_confirmation: string }) => api.request('/auth/reset-password', { method: 'POST', body }),
    changePassword: (body: { current_password: string, password: string, password_confirmation: string }) => api.request('/auth/password', { method: 'PUT', body }),
  }
}
