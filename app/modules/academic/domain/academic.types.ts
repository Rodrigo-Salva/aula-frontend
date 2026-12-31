export interface AcademicYear {
  id: number
  name: string
  starts_on: string
  ends_on: string
  is_open: boolean
  classrooms_count?: number
  terms?: AcademicTerm[]
  document_requirements?: { level: string, kind: string }[]
}

export interface AcademicTerm { id: number, academic_year_id: number, number: number, name: string, starts_on: string, ends_on: string, status: 'open' | 'closed' | 'published', change_reason?: string | null }

export interface Course {
  id: number
  name: string
  description?: string | null
  classrooms_count?: number
}

export interface Classroom {
  id: number
  academic_year_id: number
  level: string
  grade: number
  section: string
  capacity: number
  tutor?: string | null
  label: string
  occupied?: number
  academic_year?: AcademicYear
  courses?: Course[]
}
