import type { UserRole } from './auth.types'

export const homePathFor = (role?: UserRole, permissions: string[] = []) => {
  if (permissions.includes('portal.view') || role === 'apoderado') return '/portal'
  if (permissions.includes('teaching.view') || role === 'docente') return '/grades'
  return '/'
}
