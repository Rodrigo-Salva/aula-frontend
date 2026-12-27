import type { UserRole } from './auth.types'

/** El personal del colegio ve el menú de gestión, aunque además tenga `portal.view` (la administración tiene todos los permisos). */
export const isFamilyOnly = (role?: UserRole, permissions: string[] = []) => {
  if (role === 'admin' || permissions.includes('*')) return false
  if (!permissions.includes('portal.view')) return role === 'apoderado' && permissions.length === 0
  const staffPermissions = ['settings.manage', 'students.view', 'enrollments.view', 'billing.view', 'teaching.view', 'admissions.view', 'academic.manage', 'users.view', 'audit.view']
  return !staffPermissions.some(permission => permissions.includes(permission))
}

export const homePathFor = (role?: UserRole, permissions: string[] = []) => {
  if (role === 'admin' || permissions.includes('*') || permissions.includes('settings.manage')) return '/'
  if (isFamilyOnly(role, permissions)) return '/portal'
  if (permissions.includes('students.view') && permissions.includes('enrollments.view')) return '/'
  if (permissions.includes('teaching.view') || role === 'docente') return '/grades'
  if (!permissions.length) return '/'
  // Roles personalizados: la primera pantalla que sí pueden abrir.
  const pages: [string, string][] = [['students.view', '/students'], ['enrollments.view', '/enrollments'], ['billing.view', '/billing'], ['admissions.view', '/admissions'], ['academic.manage', '/academic'], ['users.view', '/users'], ['audit.view', '/audit'], ['communications.view', '/announcements']]
  return pages.find(([permission]) => permissions.includes(permission))?.[1] ?? '/profile'
}
