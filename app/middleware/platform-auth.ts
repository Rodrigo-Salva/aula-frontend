import { usePlatformSession } from '~/modules/platform/application/usePlatformSession'

export default defineNuxtRouteMiddleware(async () => {
  const { token, user, initialized, fetchUser } = usePlatformSession()
  if (!token.value) return navigateTo('/platform/login')
  if (!initialized.value || !user.value) await fetchUser()
  if (!user.value) return navigateTo('/platform/login')
})
