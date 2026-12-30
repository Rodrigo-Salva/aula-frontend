import type { Enrollment } from '~/modules/enrollments/domain/enrollment.types'
import type { Student } from '~/modules/students/domain/student.types'
import type { ApiList } from '~/shared/api/contracts'

export interface FamilyGrade { id: number, term: number, mark: string, comment?: string | null, course_id: number, course?: { id: number, name: string } }
export interface FamilyLesson { id: number, weekday: number, starts_at: string, ends_at: string, course?: { name: string }, teacher?: { name: string } }
export interface FamilyPayment { id: number, code: string, amount_cents: number, paid_on: string, method: string, voided_at?: string | null }
export interface FamilyCharge { id: number, concept: string, due_on: string, amount_cents: number, paid_cents: number, balance_cents: number, status_label: 'Anulada' | 'Pagada' | 'Vencida' | 'Pendiente', payments?: FamilyPayment[] }
export interface FamilyAttendance { id: number, on_date: string, status: 'present' | 'absent' | 'late' | 'excused', note?: string | null }

export interface FamilyEnrollment extends Enrollment {
  grades?: FamilyGrade[]
  charges?: FamilyCharge[]
  classroom?: Enrollment['classroom'] & { lessons?: FamilyLesson[] }
}

export interface FamilyStudent extends Student { enrollments?: FamilyEnrollment[] }
export interface FamilyDetail { student: FamilyStudent, attendance: ApiList<FamilyAttendance> }
