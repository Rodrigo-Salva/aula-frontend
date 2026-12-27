import assert from 'node:assert/strict'
import test from 'node:test'
import { todayLocal } from '../app/shared/utils/date.ts'

test('la fecha propuesta usa el día local, no el UTC', () => {
  assert.equal(todayLocal(new Date(2026, 0, 5, 23, 30)), '2026-01-05')
})
