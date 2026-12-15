import { useApiClient } from '~/core/http/useApiClient'
import { createEnrollmentsRepository } from '../infrastructure/enrollments.repository'
export const useEnrollmentsGateway = () => createEnrollmentsRepository(useApiClient())
