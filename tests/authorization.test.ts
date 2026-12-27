import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { homePathFor, isFamilyOnly } from '../app/modules/authentication/domain/authorization.ts'

describe('authorization domain', () => {
  it('routes families to their portal', () => {
    assert.equal(homePathFor('apoderado', []), '/portal')
    assert.equal(homePathFor('custom', ['portal.view']), '/portal')
  })

  it('routes teaching users to grades', () => {
    assert.equal(homePathFor('docente', []), '/grades')
    assert.equal(homePathFor('custom', ['teaching.view']), '/grades')
  })

  it('does not treat an administrator with portal.view as a family', () => {
    const everything = ['settings.manage', 'students.view', 'enrollments.view', 'portal.view']
    assert.equal(homePathFor('admin', everything), '/')
    assert.equal(isFamilyOnly('admin', everything), false)
    assert.equal(isFamilyOnly('apoderado', ['portal.view']), true)
  })

  it('sends custom roles to a screen they can open', () => {
    assert.equal(homePathFor('secretaria', ['billing.view']), '/billing')
    assert.equal(homePathFor('secretaria', ['students.view']), '/students')
  })

  it('keeps administrative users on dashboard', () => {
    assert.equal(homePathFor('admin', ['settings.manage']), '/')
    assert.equal(homePathFor(undefined, []), '/')
  })
})
