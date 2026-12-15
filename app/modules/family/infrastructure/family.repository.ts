import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiList } from '~/shared/api/contracts'
import type { FamilyStudent } from '../domain/family.types'

export const createFamilyRepository = (api: ApiClient) => ({
  students: () => api.request<ApiList<FamilyStudent>>('/portal/students'),
  certificatePdf: (id: number) => api.request<Blob>(`/enrollments/${id}/certificate.pdf`, { responseType: 'blob' }),
  reportCardPdf: (id: number) => api.request<Blob>(`/enrollments/${id}/report-card.pdf`, { responseType: 'blob' }),
  statementPdf: (id: number) => api.request<Blob>(`/enrollments/${id}/statement.pdf`, { responseType: 'blob' }),
})
