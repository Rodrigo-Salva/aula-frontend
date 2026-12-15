import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiList, ApiQuery } from '~/shared/api/contracts'
import type { Student, StudentDocument, StudentPayload } from '../domain/student.types'

export function createStudentsRepository(api: ApiClient) {
  return {
    list: (query: ApiQuery) => api.request<ApiList<Student>>('/students', { query }),
    create: (payload: StudentPayload) => api.request('/students', { method: 'POST', body: payload }),
    update: (id: number, payload: StudentPayload) => api.request(`/students/${id}`, { method: 'PUT', body: payload }),
    documents: (id: number) => api.request<ApiList<StudentDocument>>(`/students/${id}/documents`),
    uploadDocument: (id: number, kind: string, file: File) => { const body = new FormData(); body.append('student_id', String(id)); body.append('kind', kind); body.append('file', file); return api.request(`/students/${id}/documents`, { method: 'POST', body }) },
    reviewDocument: (id: number, status: 'approved' | 'rejected', reviewNote?: string) => api.request(`/documents/${id}`, { method: 'PATCH', body: { status, review_note: reviewNote } }),
    downloadDocument: (id: number) => api.request<Blob>(`/documents/${id}/download`, { responseType: 'blob' }),
    importTemplate: () => api.request<Blob>('/students-import/template', { responseType: 'blob' }),
    importCsv: (file: File) => { const body = new FormData(); body.append('file', file); return api.request('/students-import', { method: 'POST', body }) },
  }
}
