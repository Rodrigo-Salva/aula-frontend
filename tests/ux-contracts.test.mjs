import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { describe, it } from 'node:test'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')

describe('UX feedback contract', () => {
  it('uses the branded action dialog instead of browser confirm and prompt', () => {
    const modules = new URL('../app/modules/', import.meta.url)
    const files = readdirSync(modules, { recursive: true })
      .filter(path => String(path).endsWith('.vue'))
      .map(path => read(`../app/modules/${String(path).replaceAll('\\', '/')}`))
      .join('\n')
    assert.doesNotMatch(files, /(?:window\.)?confirm\s*\(/)
    assert.doesNotMatch(files, /(?:window\.)?prompt\s*\(/)
    assert.match(read('../app/app.vue'), /AppActionDialog/)
    assert.match(read('../app/components/AppActionDialog.vue'), /role="alertdialog"/)
    assert.match(read('../app/components/AppActionDialog.vue'), /Este dato es obligatorio/)
  })

  it('normalizes API failures and surfaces field validation inside modals', () => {
    const errors = read('../app/shared/api/errors.ts')
    for (const status of ['403', '404', '409', '422', '429', '500', '503']) assert.ok(errors.includes(`${status}:`), status)
    assert.match(errors, /No pudimos conectarnos con el servidor/)
    assert.match(errors, /Código de soporte/)
    assert.match(errors, /x-request-id/)
    assert.match(read('../app/components/AppModal.vue'), /AppFormErrors/)
    assert.match(read('../app/core/http/useApiClient.ts'), /validation\.capture/)
    assert.match(read('../app/modules/platform/infrastructure/platform.repository.ts'), /validation\.capture/)
  })

  it('keeps feedback accessible, deduplicated and visible longer for failures', () => {
    const toast = read('../app/composables/useToast.ts')
    assert.match(toast, /duplicate/)
    assert.match(toast, /tone === 'error' \? 7000 : 4500/)
    assert.match(read('../app/components/AppToastHost.vue'), /role="message\.tone === 'error' \? 'alert' : 'status'"/)
  })

  it('keeps tables readable and actions reachable on small screens', () => {
    const css = read('../app/assets/css/main.css')
    assert.match(css, /overscroll-behavior-inline: contain/)
    assert.match(css, /\.data-table \{[^}]*min-width: 720px/s)
    assert.match(css, /\.data-table th:last-child, \.data-table td:last-child \{ position: sticky/)
  })

  it('reports failures in previews, downloads and automatic read receipts', () => {
    const enrollments = read('../app/modules/enrollments/presentation/pages/EnrollmentsPage.vue')
    const students = read('../app/modules/students/presentation/pages/StudentsPage.vue')
    const communications = read('../app/modules/communications/presentation/pages/CommunicationsPage.vue')
    assert.match(enrollments, /No se pudo preparar la promoción/)
    assert.match(enrollments, /No se pudo actualizar la vista previa/)
    assert.match(students, /No se pudo descargar la plantilla/)
    assert.match(students, /No se pudo descargar/)
    assert.match(communications, /No se pudo confirmar la lectura/)
  })

  it('provides confirmed and reported finance reversals', () => {
    const page = read('../app/modules/billing/presentation/pages/BillingPage.vue')
    for (const operation of ['cancelCharge', 'voidPayment', 'revokeAid']) assert.match(page, new RegExp(`async function ${operation}`))
    for (const feedback of ['Cuota anulada', 'Pago anulado', 'Beneficio revocado']) assert.ok(page.includes(feedback), feedback)
    assert.match(page, /requestReason/)
  })

  it('does not clear finance or admission forms after failed requests', () => {
    const billing = read('../app/modules/billing/presentation/pages/BillingPage.vue')
    const admissions = read('../app/modules/admissions/presentation/pages/AdmissionsPage.vue')
    assert.match(billing, /return true/)
    assert.match(billing, /return false/)
    assert.match(billing, /if \(await run\([^\n]+Cuotas generadas/)
    assert.match(admissions, /if \(await run\([^\n]+Evaluación registrada/)
    assert.match(admissions, /if \(await run\([^\n]+Documento cargado/)
  })
})
