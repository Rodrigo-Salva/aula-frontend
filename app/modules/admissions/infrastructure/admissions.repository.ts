import type { ApiClient } from '~/core/http/useApiClient'
import type { AcademicYear, Classroom } from '~/modules/academic/domain/academic.types'
import type { ApiItem, ApiList, ApiQuery } from '~/shared/api/contracts'
import type { AdmissionApplication, AdmissionDocument, AdmissionPayload, AdmissionStatus } from '../domain/admission.types'

export const createAdmissionsRepository = (api: ApiClient) => ({
  list: (query: ApiQuery) => api.request<ApiList<AdmissionApplication>>('/admissions', { query }),
  find: (id: number) => api.request<ApiItem<AdmissionApplication>>(`/admissions/${id}`),
  create: (payload: AdmissionPayload) => api.request<ApiItem<AdmissionApplication>>('/admissions', { method: 'POST', body: payload }),
  update: (id: number, payload: AdmissionPayload) => api.request<ApiItem<AdmissionApplication>>(`/admissions/${id}`, { method: 'PUT', body: payload }),
  changeStatus: (id: number, status: AdmissionStatus, notes?: string) => api.request<ApiItem<AdmissionApplication>>(`/admissions/${id}/status`, { method: 'PATCH', body: { status, notes } }),
  evaluate: (id: number, payload: { criterion: string, score: number, max_score: number, note?: string }) => api.request(`/admissions/${id}/evaluations`, { method: 'POST', body: payload }),
  uploadDocument: (id: number, kind: string, file: File) => {
    const body = new FormData()
    body.append('kind', kind)
    body.append('file', file)
    return api.request(`/admissions/${id}/documents`, { method: 'POST', body })
  },
  reviewDocument: (id: number, status: 'approved' | 'rejected', reviewNote?: string) => api.request<ApiItem<AdmissionDocument>>(`/admission-documents/${id}`, { method: 'PATCH', body: { status, review_note: reviewNote } }),
  downloadDocument: (id: number) => api.request<Blob>(`/admission-documents/${id}/download`, { responseType: 'blob' }),
  enroll: (id: number, classroomId: number, enrolledOn?: string) => api.request(`/admissions/${id}/enroll`, { method: 'POST', body: { classroom_id: classroomId, enrolled_on: enrolledOn || undefined } }),
  years: () => api.request<ApiList<AcademicYear>>('/admissions/catalog/years'),
  classrooms: () => api.request<ApiList<Classroom>>('/admissions/catalog/classrooms'),
})
