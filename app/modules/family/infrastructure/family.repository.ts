import type { StudentDocument } from '~/modules/students/domain/student.types'
import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem, ApiList } from '~/shared/api/contracts'
import type { FamilyDetail, FamilyStudent } from '../domain/family.types'

export const createFamilyRepository = (api: ApiClient) => ({
  students: () => api.request<ApiList<FamilyStudent>>('/portal/students'),
  student: (id: number, page = 1) => api.request<ApiItem<FamilyDetail>>(`/portal/students/${id}`, { query: { page } }),
  documents: (id: number) => api.request<ApiList<StudentDocument>>(`/students/${id}/documents`),
  uploadDocument: (id: number, kind: string, file: File) => {
    const body = new FormData()
    body.append('kind', kind)
    body.append('file', file)
    return api.request<ApiItem<StudentDocument>>(`/students/${id}/documents`, { method: 'POST', body })
  },
  downloadDocument: (id: number) => api.request<Blob>(`/documents/${id}/download`, { responseType: 'blob' }),
  receiptPdf: (id: number) => api.request<Blob>(`/payments/${id}/receipt.pdf`, { responseType: 'blob' }),
  certificatePdf: (id: number) => api.request<Blob>(`/enrollments/${id}/certificate.pdf`, { responseType: 'blob' }),
  reportCardPdf: (id: number) => api.request<Blob>(`/enrollments/${id}/report-card.pdf`, { responseType: 'blob' }),
  statementPdf: (id: number) => api.request<Blob>(`/enrollments/${id}/statement.pdf`, { responseType: 'blob' }),
})
