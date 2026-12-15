import type { Classroom } from '~/modules/academic/domain/academic.types'
import type { Enrollment } from '~/modules/enrollments/domain/enrollment.types'

export interface DashboardData {
  students_count: number
  enrollments_count: number
  open_years_count: number
  classrooms: Classroom[]
  recent_enrollments: Enrollment[]
}
