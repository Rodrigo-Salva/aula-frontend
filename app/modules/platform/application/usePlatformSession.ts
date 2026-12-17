import { createPlatformRepository } from '../infrastructure/platform.repository'
import type { PlatformAdmin } from '../domain/platform.types'

export function usePlatformSession() {
  const repository = createPlatformRepository()
  const user = useState<PlatformAdmin | null>('platform-user', () => null)
  const initialized = useState('platform-initialized', () => false)

  async function login(email: string, password: string, twoFactorCode?: string) {
    const response = await repository.login(email, password, twoFactorCode)
    repository.token.value = response.data.token
    user.value = response.data.user
    initialized.value = true
  }
  async function fetchUser() {
    if (!repository.token.value) { user.value = null; initialized.value = true; return null }
    try { user.value = (await repository.me()).data; return user.value }
    catch { repository.token.value = null; user.value = null; return null }
    finally { initialized.value = true }
  }
  async function logout() {
    try { if (repository.token.value) await repository.logout() }
    finally { repository.token.value = null; user.value = null; await navigateTo('/platform/login') }
  }
  return { repository, user, token: repository.token, initialized, login, fetchUser, logout }
}
