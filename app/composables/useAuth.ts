import { useAuthSession } from '~/modules/authentication/application/useAuthSession'

/** API pública de sesión para layouts, middleware y módulos. */
export function useAuth() {
  return useAuthSession()
}
