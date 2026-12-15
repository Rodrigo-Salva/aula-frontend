import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { homePathFor } from '../app/modules/authentication/domain/authorization.ts'

describe('authorization domain', () => {
  it('routes families to their portal', () => {
    assert.equal(homePathFor('apoderado', []), '/portal')
    assert.equal(homePathFor('custom', ['portal.view']), '/portal')
  })

  it('routes teaching users to grades', () => {
    assert.equal(homePathFor('docente', []), '/grades')
    assert.equal(homePathFor('custom', ['teaching.view']), '/grades')
  })

  it('keeps administrative users on dashboard', () => {
    assert.equal(homePathFor('admin', ['settings.manage']), '/')
    assert.equal(homePathFor(undefined, []), '/')
  })
})
