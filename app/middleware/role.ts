import type { UserRole } from '~/modules/authentication/domain/auth.types'
import { homePathFor } from '~/modules/authentication/domain/authorization'

export default defineNuxtRouteMiddleware((to) => {
  const { user, can } = useAuth()
  const permission = to.meta.permission as string | undefined
  if (permission && user.value && !can(permission)) return navigateTo(homePathFor(user.value.role, user.value.permissions))
  const roles = to.meta.roles as UserRole[] | undefined
  if (!permission && roles?.length && user.value && !roles.includes(user.value.role)) return navigateTo(homePathFor(user.value.role, user.value.permissions))
})
