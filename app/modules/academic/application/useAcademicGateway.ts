import { useApiClient } from '~/core/http/useApiClient'
import { createAcademicRepository } from '../infrastructure/academic.repository'
export const useAcademicGateway = () => createAcademicRepository(useApiClient())
