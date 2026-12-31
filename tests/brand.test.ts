import assert from 'node:assert/strict'
import test from 'node:test'
import { brandColors, DEFAULT_ACCENT } from '../app/modules/authentication/domain/brand.ts'

test('el color del colegio deriva sus tonos y el predeterminado o inválido no cambia el tema', () => {
  assert.equal(brandColors('#2244aa')['--primary'], '#2244aa')
  assert.match(brandColors('#2244aa')['--primary-soft']!, /#2244aa 12%/)
  for (const value of [DEFAULT_ACCENT, 'red; }', '', null])
    assert.deepEqual(Object.values(brandColors(value)), [null, null, null])
})
