import type { UserRole } from '~/modules/authentication/domain/auth.types'

declare module '#app' {
  interface PageMeta { roles?: UserRole[], permission?: string }
}

export {}
