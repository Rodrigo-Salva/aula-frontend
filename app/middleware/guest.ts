export default defineNuxtRouteMiddleware(async () => {
  const { token, user, initialized, fetchUser } = useAuth()
  if (token.value && (!initialized.value || !user.value)) await fetchUser()
  if (user.value) return navigateTo('/')
})
