import type { AcademicYear, Classroom } from '~/modules/academic/domain/academic.types'
import type { Student } from '~/modules/students/domain/student.types'

export type EnrollmentStatus = 'active' | 'cancelled'
export type AdmissionStatus = 'complete' | 'provisional'

export interface Enrollment {
  id: number
  code: string
  student_id: number
  academic_year_id: number
  classroom_id: number
  status: EnrollmentStatus
  admission_status: AdmissionStatus
  enrolled_on: string
  provisional_until?: string | null
  student?: Student
  academic_year?: AcademicYear
  classroom?: Classroom
}

export interface PromotionPreview {
  source: Classroom | null
  target: Classroom | null
  students: Enrollment[]
  compatible_targets: Classroom[]
  available: number
}
