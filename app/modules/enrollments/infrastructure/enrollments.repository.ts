import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem, ApiList, ApiQuery } from '~/shared/api/contracts'
import type { Classroom } from '~/modules/academic/domain/academic.types'
import type { Student } from '~/modules/students/domain/student.types'
import type { Enrollment, PromotionPreview } from '../domain/enrollment.types'

export const createEnrollmentsRepository = (api: ApiClient) => ({
  list: (query: ApiQuery) => api.request<ApiList<Enrollment>>('/enrollments', { query }),
  exportCsv: (query: ApiQuery) => api.request<Blob>('/enrollments/export', { query, responseType: 'blob' }),
  certificatePdf: (id: number) => api.request<Blob>(`/enrollments/${id}/certificate.pdf`, { responseType: 'blob' }),
  reportCardPdf: (id: number) => api.request<Blob>(`/enrollments/${id}/report-card.pdf`, { responseType: 'blob' }),
  catalog: () => api.request<ApiItem<{ students: Student[], classrooms: Classroom[] }>>('/enrollments/catalog'),
  create: (body: Record<string, unknown>) => api.request('/enrollments', { method: 'POST', body }),
  status: (id: number, status: 'active' | 'cancelled', reason?: string) => api.request(`/enrollments/${id}/status`, { method: 'PATCH', body: { status, reason } }),
  transferOptions: (id: number) => api.request<ApiList<Classroom>>(`/enrollments/${id}/transfer-options`),
  transfer: (id: number, classroomId: number, reason: string) => api.request(`/enrollments/${id}/transfer`, { method: 'POST', body: { classroom_id: classroomId, reason } }),
  promotionPreview: (sourceId?: number, targetId?: number) => api.request<ApiItem<PromotionPreview>>('/promotions/preview', { query: { source_id: sourceId, target_id: targetId } }),
  promote: (sourceId: number, targetId: number, enrolledOn: string) => api.request('/promotions', { method: 'POST', body: { source_id: sourceId, target_id: targetId, enrolled_on: enrolledOn } }),
})
