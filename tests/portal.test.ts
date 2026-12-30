import assert from 'node:assert/strict'
import test from 'node:test'
import { accountSummary, gradeRows, scheduleByDay } from '../app/modules/family/domain/portal.ts'

test('las notas se agrupan por curso y bimestre', () => {
  const rows = gradeRows([
    { id: 1, course_id: 2, term: 2, mark: 'B', course: { id: 2, name: 'Matemática' } },
    { id: 2, course_id: 1, term: 1, mark: 'A', course: { id: 1, name: 'Arte' } },
    { id: 3, course_id: 2, term: 1, mark: 'AD', course: { id: 2, name: 'Matemática' } },
  ])
  assert.deepEqual(rows.map(row => [row.course, row.terms[1]?.mark, row.terms[2]?.mark]), [['Arte', 'A', undefined], ['Matemática', 'AD', 'B']])
})

test('el horario se ordena por día y hora y omite los días libres', () => {
  const days = scheduleByDay([
    { id: 1, weekday: 3, starts_at: '10:00:00', ends_at: '11:00:00' },
    { id: 2, weekday: 1, starts_at: '09:00:00', ends_at: '10:00:00' },
    { id: 3, weekday: 1, starts_at: '08:00:00', ends_at: '09:00:00' },
  ])
  assert.deepEqual(days.map(group => [group.day, group.lessons.map(lesson => lesson.id)]), [['Lunes', [3, 2]], ['Miércoles', [1]]])
})

test('el saldo suma todos los años y separa lo vencido', () => {
  const charge = (id: number, balance: number, status: 'Pendiente' | 'Vencida' | 'Anulada', due: string) =>
    ({ id, concept: 'Pensión', due_on: due, amount_cents: 100, paid_cents: 0, balance_cents: balance, status_label: status })
  const account = accountSummary([
    { charges: [charge(2, 100, 'Pendiente', '2027-04-01')] },
    { charges: [charge(1, 60, 'Vencida', '2026-04-01'), charge(3, 0, 'Anulada', '2026-05-01')] },
  ] as never)
  assert.equal(account.pending, 160)
  assert.equal(account.overdue, 60)
  assert.deepEqual(account.charges.map(item => item.id), [1, 3, 2])
})
