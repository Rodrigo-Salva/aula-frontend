import { useApiClient } from '~/core/http/useApiClient'
import { createCommunicationsRepository } from '../infrastructure/communications.repository'

export const useCommunicationsGateway = () => createCommunicationsRepository(useApiClient())
