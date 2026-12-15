import { useApiClient } from '~/core/http/useApiClient'
import type { User } from '../domain/auth.types'
import { createAuthRepository } from '../infrastructure/auth.repository'

export function useAuthSession() {
  const user = useState<User | null>('auth-user', () => null)
  const token = useCookie<string | null>('aula_token', { sameSite: 'lax' })
  const loading = useState('auth-loading', () => false)
  const initialized = useState('auth-initialized', () => false)
  const repository = createAuthRepository(useApiClient())

  async function login(email: string, password: string, deviceName = 'navegador') {
    loading.value = true
    try {
      const response = await repository.login({ email, password, deviceName })
      token.value = response.data.token
      user.value = response.data.user
      initialized.value = true
      return response
    }
    finally { loading.value = false }
  }

  async function fetchUser() {
    if (!token.value) {
      user.value = null
      initialized.value = true
      return null
    }
    try {
      user.value = (await repository.currentUser()).data
      return user.value
    }
    catch {
      token.value = null
      user.value = null
      return null
    }
    finally { initialized.value = true }
  }

  async function logout() {
    try { if (token.value) await repository.logout() }
    finally {
      token.value = null
      user.value = null
      initialized.value = true
      await navigateTo('/login')
    }
  }

  const can = (permission: string) => Boolean(user.value?.permissions?.includes('*') || user.value?.permissions?.includes(permission))
  const isAdmin = computed(() => can('settings.manage'))
  const isStaff = computed(() => can('students.view') && can('enrollments.view'))
  return { user, token, loading, initialized, isAdmin, isStaff, can, login, fetchUser, logout }
}
