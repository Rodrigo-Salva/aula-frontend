import { useApiClient } from '~/core/http/useApiClient'
import { createBillingRepository } from '../infrastructure/billing.repository'
export const useBillingGateway = () => createBillingRepository(useApiClient())
