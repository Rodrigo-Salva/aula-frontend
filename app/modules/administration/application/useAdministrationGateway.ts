import { useApiClient } from '~/core/http/useApiClient'
import { createAdministrationRepository } from '../infrastructure/administration.repository'
export const useAdministrationGateway = () => createAdministrationRepository(useApiClient())
