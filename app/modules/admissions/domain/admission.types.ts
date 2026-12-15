import type { AcademicYear, Classroom } from '~/modules/academic/domain/academic.types'

export type AdmissionStatus = 'draft' | 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'enrolled'

export interface Applicant {
  id: number
  document: string
  first_name: string
  last_name: string
  full_name: string
  birth_date: string
  guardian_name: string
  guardian_phone: string
  guardian_email?: string | null
  address?: string | null
}

export interface AdmissionEvaluation {
  id: number
  criterion: string
  score: number
  max_score: number
  note?: string | null
  created_at: string
}

export interface AdmissionDocument {
  id: number
  kind: string
  original_name: string
  mime: string
  status: 'pending' | 'approved' | 'rejected'
  review_note?: string | null
  created_at: string
}

export interface AdmissionApplication {
  id: number
  status: AdmissionStatus
  level: string
  grade: number
  notes?: string | null
  reviewed_at?: string | null
  enrollment_id?: number | null
  applicant: Applicant
  academic_year: AcademicYear
  evaluations?: AdmissionEvaluation[]
  documents?: AdmissionDocument[]
  created_at: string
}

export interface AdmissionPayload {
  document: string
  first_name: string
  last_name: string
  birth_date: string
  guardian_name: string
  guardian_phone: string
  guardian_email: string
  address: string
  academic_year_id: number | null
  level: string
  grade: number
  status?: 'draft' | 'submitted'
  notes: string
}

export interface AdmissionCatalog {
  years: AcademicYear[]
  classrooms: Classroom[]
}
