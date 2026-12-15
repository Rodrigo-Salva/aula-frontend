import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem, ApiList, ApiQuery } from '~/shared/api/contracts'
import type { AttendanceSheet, Competency, CompetencyPayload, CompetencySheet, GradeSheet, Lesson, Teacher } from '../domain/teaching.types'

export const createTeachingRepository = (api: ApiClient) => ({
  attendance: (query: ApiQuery) => api.request<ApiItem<AttendanceSheet>>('/attendance', { query }),
  saveAttendance: (body: Record<string, unknown>) => api.request('/attendance', { method: 'POST', body }),
  grades: (query: ApiQuery) => api.request<ApiItem<GradeSheet>>('/grades', { query }),
  saveGrades: (body: Record<string, unknown>) => api.request('/grades', { method: 'POST', body }),
  competencies: (query: ApiQuery) => api.request<ApiList<Competency>>('/competencies', { query }),
  createCompetency: (body: CompetencyPayload) => api.request('/competencies', { method: 'POST', body }),
  updateCompetency: (id: number, body: CompetencyPayload) => api.request(`/competencies/${id}`, { method: 'PUT', body }),
  deleteCompetency: (id: number) => api.request(`/competencies/${id}`, { method: 'DELETE' }),
  competencyGrades: (query: ApiQuery) => api.request<ApiItem<CompetencySheet>>('/competency-grades', { query }),
  saveCompetencyGrades: (body: Record<string, unknown>) => api.request('/competency-grades', { method: 'POST', body }),
  teachers: (query: ApiQuery) => api.request<ApiList<Teacher>>('/teachers', { query }),
  createTeacher: (body: Record<string, unknown>) => api.request('/teachers', { method: 'POST', body }),
  updateTeacher: (id: number, body: Record<string, unknown>) => api.request(`/teachers/${id}`, { method: 'PUT', body }),
  lessons: () => api.request<ApiList<Lesson>>('/lessons', { query: { per_page: 100 } }),
  createLesson: (body: Record<string, unknown>) => api.request('/lessons', { method: 'POST', body }),
  deleteLesson: (id: number) => api.request(`/lessons/${id}`, { method: 'DELETE' }),
})
