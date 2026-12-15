import { useApiClient } from '~/core/http/useApiClient'
import { createFamilyRepository } from '../infrastructure/family.repository'
export const useFamilyGateway = () => createFamilyRepository(useApiClient())
