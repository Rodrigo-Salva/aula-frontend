import type { Classroom, Course } from '~/modules/academic/domain/academic.types'
import type { Enrollment } from '~/modules/enrollments/domain/enrollment.types'

export interface Teacher {
  id: number
  document: string
  name: string
  email?: string | null
  phone?: string | null
  specialty?: string | null
  active: boolean
  lessons_count?: number
}

export interface Lesson {
  id: number
  classroom_id: number
  course_id: number
  teacher_id: number
  weekday: number
  starts_at: string
  ends_at: string
  teacher?: Teacher
  course?: Course
  classroom?: Classroom
}

export interface AttendanceRecord { status: string, note?: string | null }
export interface AttendanceEnrollment extends Enrollment { attendances?: AttendanceRecord[] }
export interface AttendanceSheet { date: string, classrooms: Classroom[], classroom: Classroom | null, enrollments: AttendanceEnrollment[] }

export interface GradeRecord { mark: string, comment?: string | null, course_id: number, term: number }
export interface GradeEnrollment extends Enrollment { grades?: GradeRecord[] }
export interface GradeSheet { term: number, classrooms: Classroom[], classroom: Classroom | null, enrollments: GradeEnrollment[] }

export interface AssessmentCriterion { id?: number, name: string, description?: string | null, position?: number }
export interface Competency {
  id: number
  academic_year_id: number
  course_id: number
  code: string
  name: string
  description?: string | null
  weight: number
  position: number
  active: boolean
  criteria: AssessmentCriterion[]
}
export interface CompetencyScore { id: number, competency_id: number, term: number, mark: string, feedback?: string | null }
export interface CompetencyEnrollment extends Enrollment { competency_scores?: CompetencyScore[] }
export interface CompetencySheet { term: number, editable: boolean, classroom: Classroom, competencies: Competency[], enrollments: CompetencyEnrollment[] }
export interface CompetencyPayload { academic_year_id: number, course_id: number, code: string, name: string, description?: string, weight: number, position: number, active: boolean, criteria: AssessmentCriterion[] }
