import type { Enrollment } from '~/modules/enrollments/domain/enrollment.types'
import type { Student } from '~/modules/students/domain/student.types'

export interface FamilyStudent extends Student { enrollments?: Enrollment[] }
