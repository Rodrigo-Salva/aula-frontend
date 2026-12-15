import type { ApiClient } from '~/core/http/useApiClient'
import type { Classroom } from '~/modules/academic/domain/academic.types'
import type { ApiItem, ApiList, ApiQuery } from '~/shared/api/contracts'
import type { Announcement, AnnouncementPayload } from '../domain/communication.types'

export const createCommunicationsRepository = (api: ApiClient) => ({
  list: (query: ApiQuery) => api.request<ApiList<Announcement>>('/announcements', { query }),
  classrooms: () => api.request<ApiList<Classroom>>('/announcements/catalog/classrooms'),
  create: (body: AnnouncementPayload) => api.request<ApiItem<Announcement>>('/announcements', { method: 'POST', body }),
  update: (id: number, body: AnnouncementPayload) => api.request<ApiItem<Announcement>>(`/announcements/${id}`, { method: 'PUT', body }),
  publish: (id: number) => api.request<ApiItem<Announcement>>(`/announcements/${id}/publish`, { method: 'POST' }),
  markRead: (id: number) => api.request(`/announcements/${id}/read`, { method: 'POST' }),
})
