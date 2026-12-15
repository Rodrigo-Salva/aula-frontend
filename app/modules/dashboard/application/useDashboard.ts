import { useApiClient } from '~/core/http/useApiClient'
import { createDashboardRepository } from '../infrastructure/dashboard.repository'

export function useDashboard() {
  return createDashboardRepository(useApiClient())
}
