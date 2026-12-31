import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem, ApiList } from '~/shared/api/contracts'
import type { AcademicTerm, AcademicYear, Classroom, Course } from '../domain/academic.types'

export const createAcademicRepository = (api: ApiClient) => ({
  years: () => api.request<ApiList<AcademicYear>>('/years'),
  classrooms: () => api.request<ApiList<Classroom>>('/classrooms', { query: { per_page: 100 } }),
  courses: () => api.request<ApiList<Course>>('/courses'),
  year: (id: number) => api.request<ApiItem<AcademicYear>>(`/years/${id}`),
  saveRequirements: (yearId: number, requirements: Record<string, string[]>) => api.request(`/years/${yearId}/requirements`, { method: 'PUT', body: { requirements } }),
  createYear: (body: Record<string, unknown>) => api.request('/years', { method: 'POST', body }),
  updateYear: (id: number, body: Record<string, unknown>) => api.request(`/years/${id}`, { method: 'PUT', body }),
  terms: (yearId: number) => api.request<ApiList<AcademicTerm>>(`/years/${yearId}/terms`),
  updateTermDates: (id: number, body: Record<string, unknown>) => api.request(`/terms/${id}/dates`, { method: 'PUT', body }),
  updateTermStatus: (id: number, status: string, reason?: string) => api.request(`/terms/${id}/status`, { method: 'PUT', body: { status, reason } }),
  createClassroom: (body: Record<string, unknown>) => api.request('/classrooms', { method: 'POST', body }),
  updateClassroom: (id: number, body: Record<string, unknown>) => api.request(`/classrooms/${id}`, { method: 'PUT', body }),
  createCourse: (body: Record<string, unknown>) => api.request('/courses', { method: 'POST', body }),
  updateCourse: (id: number, body: Record<string, unknown>) => api.request(`/courses/${id}`, { method: 'PUT', body }),
})
