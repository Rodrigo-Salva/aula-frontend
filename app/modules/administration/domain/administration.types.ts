import type { SchoolBrand } from '~/modules/authentication/domain/auth.types'

export interface SchoolSettings extends SchoolBrand {
  address?: string | null
  phone?: string | null
  document_policy: 'provisional' | 'block'
  provisional_days: number
}

export interface Permission { id: number, key: string, name: string, group: string }
export interface Role { id: number, name: string, slug: string, is_system: boolean, users_count: number, permissions: Permission[] }
export interface RolesCatalog { roles: Role[], permissions: Permission[] }
export interface AuditLog { id: number, action: string, subject_type: string, subject_id?: number | null, before?: Record<string, unknown> | null, after?: Record<string, unknown> | null, created_at: string, user?: { id: number, name: string } | null }
