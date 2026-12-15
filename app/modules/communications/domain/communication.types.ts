import type { Classroom } from '~/modules/academic/domain/academic.types'

export interface Announcement {
  id: number
  title: string
  body: string
  audience: 'all' | 'staff' | 'teachers' | 'families' | 'classroom'
  status: 'draft' | 'scheduled' | 'published'
  channels: ('in_app' | 'email')[]
  classroom_id?: number | null
  classroom?: Classroom | null
  scheduled_for?: string | null
  published_at?: string | null
  expires_at?: string | null
  created_at: string
  read?: boolean
  deliveries_count?: number
  reads_count?: number
}

export interface AnnouncementPayload {
  title: string
  body: string
  audience: Announcement['audience']
  classroom_id: number | null
  channels: ('in_app' | 'email')[]
  scheduled_for: string
  expires_at: string
}
