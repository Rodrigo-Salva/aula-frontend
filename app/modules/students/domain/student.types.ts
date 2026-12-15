export interface Student {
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
  active: boolean
}

export type StudentPayload = Omit<Student, 'id' | 'full_name'>

export interface StudentDocument { id: number, student_id: number, kind: string, original_name: string, mime: string, status: 'pending' | 'approved' | 'rejected', review_note?: string | null, created_at: string }
