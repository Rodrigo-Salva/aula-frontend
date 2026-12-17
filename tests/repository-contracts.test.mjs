import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')

describe('HTTP repository contracts', () => {
  it('covers hardened authentication and session management', () => {
    const repository = read('../app/modules/authentication/infrastructure/auth.repository.ts')
    const cookie = read('../app/shared/security/authCookie.ts')
    for (const endpoint of ['/auth/sessions', '/auth/two-factor/setup', '/auth/two-factor/confirm', '/auth/two-factor']) assert.ok(repository.includes(endpoint), endpoint)
    assert.match(repository, /two_factor_code/)
    assert.match(cookie, /sameSite:\s*'strict'/)
    assert.match(cookie, /secure:\s*import\.meta\.env\.PROD/)
    assert.match(cookie, /maxAge:\s*60 \* 60 \* 12/)
  })

  it('covers the complete admission workflow', () => {
    const source = read('../app/modules/admissions/infrastructure/admissions.repository.ts')
    for (const endpoint of ['/admissions', '/evaluations', '/documents', '/enroll', '/admission-documents/']) assert.ok(source.includes(endpoint), endpoint)
  })

  it('covers advanced finance and PDF documents', () => {
    const source = read('../app/modules/billing/infrastructure/billing.repository.ts')
    for (const endpoint of ['/financial-aids', '/revoke', '/payment-agreements', '/late-fees/apply', '/charges/', '/cancel', '/payments/', '/void', '/cash-closing', '/reopen', '/statement.pdf', '/receipt.pdf']) assert.ok(source.includes(endpoint), endpoint)
  })

  it('covers bulk enrollment operations and private student records', () => {
    const enrollments = read('../app/modules/enrollments/infrastructure/enrollments.repository.ts')
    const students = read('../app/modules/students/infrastructure/students.repository.ts')
    for (const endpoint of ['/promotions/preview', '/promotions', '/transfer', '/certificate.pdf', '/report-card.pdf']) assert.ok(enrollments.includes(endpoint), endpoint)
    for (const endpoint of ['/students-import/template', '/students-import', '/documents', '/download']) assert.ok(students.includes(endpoint), endpoint)
  })

  it('covers competency assessment and schedule administration', () => {
    const source = read('../app/modules/teaching/infrastructure/teaching.repository.ts')
    for (const endpoint of ['/competencies', '/competency-grades', '/attendance', '/grades', '/lessons']) assert.ok(source.includes(endpoint), endpoint)
    assert.match(source, /deleteLesson/)
  })

  it('covers segmented communications and read receipts', () => {
    const source = read('../app/modules/communications/infrastructure/communications.repository.ts')
    for (const endpoint of ['/announcements', '/publish', '/read', '/classrooms']) assert.ok(source.includes(endpoint), endpoint)
  })

  it('keeps the platform API isolated behind its own token and base URL', () => {
    const source = read('../app/modules/platform/infrastructure/platform.repository.ts')
    assert.match(source, /aula_platform_token/)
    assert.match(source, /platformApiBase/)
    assert.doesNotMatch(source, /aula_token['"]/)
    for (const endpoint of ['/auth/two-factor/setup', '/auth/two-factor/confirm', '/auth/two-factor']) assert.ok(source.includes(endpoint), endpoint)
  })

  it('declares permission middleware on sensitive pages', () => {
    const pages = {
      admissions: read('../app/pages/admissions.vue'),
      roles: read('../app/pages/roles.vue'),
      announcements: read('../app/pages/announcements.vue'),
    }
    assert.match(pages.admissions, /admissions\.view/)
    assert.match(pages.roles, /settings\.manage/)
    assert.match(pages.announcements, /communications\.view/)
  })
})
