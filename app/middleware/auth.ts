export default defineNuxtRouteMiddleware(async () => {
  const { token, user, initialized, fetchUser } = useAuth()
  if (!token.value) return navigateTo('/login')
  if (!initialized.value || !user.value) await fetchUser()
  if (!user.value) return navigateTo('/login')
})
