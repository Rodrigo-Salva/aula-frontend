export type UserRole = string

export interface UserRoleSummary { id: number, name: string, slug: string }
export interface UserSchool { id: number, name: string, slug: string, timezone: string, currency: string }

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  role_label: string
  active: boolean
  teacher_id?: number | null
  roles: UserRoleSummary[]
  permissions: string[]
  school?: UserSchool | null
  students?: { id: number, full_name: string, document: string }[]
  teacher?: { id: number, name: string, document: string } | null
}

export interface SchoolBrand {
  name: string
  accent: string
  logo_url: string | null
}

export interface LoginCredentials {
  email: string
  password: string
  deviceName?: string
}

export interface LoginResponse {
  message: string
  data: { token: string, token_type: 'Bearer', user: User }
}
