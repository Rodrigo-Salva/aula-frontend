import type { ApiClient } from '~/core/http/useApiClient'
import type { User } from '~/modules/authentication/domain/auth.types'
import type { ApiItem, ApiList, ApiQuery } from '~/shared/api/contracts'
import type { AuditLog, Role, RolesCatalog, SchoolSettings } from '../domain/administration.types'

export const createAdministrationRepository = (api: ApiClient) => ({
  users: (query: ApiQuery) => api.request<ApiList<User>>('/users', { query }),
  settings: () => api.request<ApiItem<SchoolSettings>>('/settings'),
  updateSettings: (body: FormData) => api.request<ApiItem<SchoolSettings>>('/settings', { method: 'POST', body }),
  roles: () => api.request<ApiItem<RolesCatalog>>('/roles'),
  createRole: (body: { name: string, slug: string, permission_ids: number[] }) => api.request<ApiItem<Role>>('/roles', { method: 'POST', body }),
  updateRole: (id: number, body: { name: string, slug: string, permission_ids: number[] }) => api.request<ApiItem<Role>>(`/roles/${id}`, { method: 'PUT', body }),
  deleteRole: (id: number) => api.request(`/roles/${id}`, { method: 'DELETE' }),
  assignRoles: (userId: number, roleIds: number[]) => api.request<ApiItem<User>>(`/users/${userId}/roles`, { method: 'PUT', body: { role_ids: roleIds } }),
  createUser: (body: Record<string, unknown>) => api.request<ApiItem<User>>('/users', { method: 'POST', body }),
  updateUser: (id: number, body: Record<string, unknown>) => api.request<ApiItem<User>>(`/users/${id}`, { method: 'PUT', body }),
  teachers: () => api.request<ApiList<{ id: number, name: string, document: string, active: boolean }>>('/teachers', { query: { active: 1, per_page: 100 } }),
  students: () => api.request<ApiList<{ id: number, full_name: string, document: string }>>('/students', { query: { active: 1, per_page: 100 } }),
  audit: (query: ApiQuery) => api.request<ApiList<AuditLog> & { meta_types?: string[] }>('/audit', { query }),
})
