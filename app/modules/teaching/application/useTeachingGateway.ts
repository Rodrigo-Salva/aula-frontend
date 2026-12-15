import { useApiClient } from '~/core/http/useApiClient'
import { createTeachingRepository } from '../infrastructure/teaching.repository'
export const useTeachingGateway = () => createTeachingRepository(useApiClient())
