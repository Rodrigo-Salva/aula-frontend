import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem } from '~/shared/api/contracts'
import type { DashboardData } from '../domain/dashboard.types'

export const createDashboardRepository = (api: ApiClient) => ({
  summary: () => api.request<ApiItem<DashboardData>>('/dashboard'),
})
