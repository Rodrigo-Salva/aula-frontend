import { expect, test } from '@playwright/test'

const school = { data: { name: 'Aula', accent: '#176b52', logo_url: null } }

test('la compilación aplica CSP con nonce y cabeceras defensivas', async ({ page }) => {
  await page.route('**/api/v1/school', route => route.fulfill({ json: school }))
  const response = await page.goto('/login')

  expect(response).not.toBeNull()
  const headers = response!.headers()
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['content-security-policy']).toMatch(/nonce-[^' ;]+/)
  expect(headers['x-frame-options']).toBe('DENY')
  expect(headers['x-powered-by']).toBeUndefined()

  const inlineScripts = await page.locator('script:not([src])').evaluateAll(scripts => scripts
    .filter(script => script.textContent?.trim() && !['application/json', 'application/ld+json'].includes(script.getAttribute('type') || ''))
    .map(script => (script as HTMLScriptElement).nonce))
  expect(inlineScripts.length).toBeGreaterThan(0)
  expect(inlineScripts.every(Boolean)).toBe(true)
})

test('solicita y reenvía el segundo factor sin emitir un token', async ({ page }) => {
  let submittedCode: string | undefined
  await page.route('**/api/v1/**', async route => {
    const request = route.request()
    if (request.url().endsWith('/school')) return route.fulfill({ json: school })
    if (request.url().endsWith('/auth/login')) {
      submittedCode = request.postDataJSON()?.two_factor_code
      return route.fulfill({
        status: 422,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Ingresa el segundo factor.', errors: { two_factor_code: ['Código requerido.'] } }),
      })
    }
    return route.fulfill({ status: 404, json: { message: 'No encontrado.' } })
  })

  await page.goto('/login')
  await page.getByLabel('Correo electrónico').fill('admin@aula.local')
  await page.locator('#password').fill('Correcta12345')
  await page.getByRole('button', { name: 'Ingresar a Aula' }).click()
  await expect(page.getByLabel('Código de verificación')).toBeVisible()
  await page.getByLabel('Código de verificación').fill('ABCDE-12345')
  await page.getByRole('button', { name: 'Ingresar a Aula' }).click()

  await expect.poll(() => submittedCode).toBe('ABCDE-12345')
  expect(await page.context().cookies()).not.toContainEqual(expect.objectContaining({ name: 'aula_token' }))
})

test('muestra el identificador de soporte sólo ante fallos del servidor', async ({ page }) => {
  const requestId = 'b519e861-7793-4d63-8225-08291be92c53'
  await page.route('**/api/v1/**', route => route.request().url().endsWith('/school')
    ? route.fulfill({ json: school })
    : route.fulfill({ status: 503, headers: { 'Content-Type': 'application/json', 'X-Request-ID': requestId }, json: { message: 'Servicio no disponible.' } }))

  await page.goto('/login')
  await page.getByLabel('Correo electrónico').fill('admin@aula.local')
  await page.locator('#password').fill('Correcta12345')
  await page.getByRole('button', { name: 'Ingresar a Aula' }).click()

  await expect(page.getByRole('alert')).toContainText(`Código de soporte: ${requestId}`)
})

test('el acceso central también exige el segundo factor', async ({ page }) => {
  let submittedCode: string | undefined
  await page.route('**/api/platform/v1/auth/login', route => {
    submittedCode = route.request().postDataJSON()?.two_factor_code
    return route.fulfill({
      status: 422,
      headers: { 'Content-Type': 'application/json' },
      json: { message: 'Segundo factor requerido.', errors: { two_factor_code: ['Código requerido.'] } },
    })
  })

  await page.goto('/platform/login')
  await page.getByLabel('Correo').fill('ops@aula.local')
  await page.getByLabel('Contraseña').fill('Platform12345')
  await page.getByRole('button', { name: 'Ingresar al panel central' }).click()
  await expect(page.getByLabel('Código de verificación')).toBeVisible()
  await page.getByLabel('Código de verificación').fill('123456')
  await page.getByRole('button', { name: 'Ingresar al panel central' }).click()

  await expect.poll(() => submittedCode).toBe('123456')
  expect(await page.context().cookies()).not.toContainEqual(expect.objectContaining({ name: 'aula_platform_token' }))
})
