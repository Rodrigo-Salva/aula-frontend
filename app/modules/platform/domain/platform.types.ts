export interface PlatformAdmin { id: number, name: string, email: string, active: boolean, two_factor_enabled: boolean }
export interface PlatformSchool {
  id: number
  name: string
  slug: string
  status: 'active' | 'suspended'
  timezone: string
  currency: string
  accent: string
  limits?: Record<string, number> | null
  users_count: number
  created_at: string
}
export interface PlatformSchoolPayload {
  name: string
  slug: string
  timezone: string
  accent: string
  admin_name: string
  admin_email: string
  admin_password: string
}
