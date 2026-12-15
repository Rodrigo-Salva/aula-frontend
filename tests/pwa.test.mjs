import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'

const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'))
const serviceWorker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')

describe('PWA contract', () => {
  it('is installable and has maskable branding', () => {
    assert.equal(manifest.display, 'standalone')
    assert.equal(manifest.start_url, '/')
    assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'))
    assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/i)
  })

  it('provides an offline fallback and versioned cache', () => {
    assert.match(serviceWorker, /offline\.html/)
    assert.match(serviceWorker, /aula-shell-v\d+/)
    assert.match(serviceWorker, /SKIP_WAITING/)
  })

  it('never caches tenant API responses', () => {
    assert.match(serviceWorker, /pathname\.startsWith\('\/api\/'\)/)
    assert.match(serviceWorker, /request\.method !== 'GET'/)
  })
})
