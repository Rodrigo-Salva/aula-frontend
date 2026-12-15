import { useApiClient } from '~/core/http/useApiClient'
import { createAuthRepository } from '../infrastructure/auth.repository'
export const useAuthenticationGateway = () => createAuthRepository(useApiClient())
