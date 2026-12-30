import type { FamilyCharge, FamilyEnrollment, FamilyGrade, FamilyLesson } from './family.types'

/** Una fila por curso con la nota de cada bimestre, ordenadas por nombre del curso. */
export function gradeRows(grades: FamilyGrade[] = []) {
  const rows = new Map<number, { course: string, terms: Record<number, FamilyGrade> }>()
  for (const grade of grades) {
    const row = rows.get(grade.course_id) ?? { course: grade.course?.name ?? 'Curso', terms: {} }
    row.terms[grade.term] = grade
    rows.set(grade.course_id, row)
  }
  return [...rows.values()].sort((a, b) => a.course.localeCompare(b.course, 'es'))
}

export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

/** Horario agrupado por día; los días sin clases no aparecen. */
export function scheduleByDay(lessons: FamilyLesson[] = []) {
  return WEEKDAYS
    .map((day, index) => ({
      day,
      lessons: lessons.filter(lesson => lesson.weekday === index + 1).sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    }))
    .filter(group => group.lessons.length)
}

/** Cuotas de todos los años, con lo pendiente y lo vencido. Las anuladas no suman. */
export function accountSummary(enrollments: FamilyEnrollment[] = []) {
  const charges: FamilyCharge[] = enrollments.flatMap(enrollment => enrollment.charges ?? [])
    .sort((a, b) => a.due_on.localeCompare(b.due_on) || a.id - b.id)
  const total = (list: FamilyCharge[]) => list.reduce((sum, charge) => sum + charge.balance_cents, 0)
  return {
    charges,
    pending: total(charges),
    overdue: total(charges.filter(charge => charge.status_label === 'Vencida')),
  }
}
