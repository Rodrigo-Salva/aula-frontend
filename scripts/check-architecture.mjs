import { readdirSync, readFileSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../app/', import.meta.url))
const violations = []

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)],
  )
}

for (const file of files(root)) {
  if (!['.ts', '.vue'].includes(extname(file))) continue
  const source = readFileSync(file, 'utf8')
  const path = relative(root, file).replaceAll('\\', '/')

  if (path.includes('/domain/') && /(?:from ['"](?:vue|#app|nuxt)|useRuntimeConfig|useState|ref\(|computed\()/.test(source)) {
    violations.push(`${path}: el dominio no puede depender de Vue o Nuxt`)
  }
  if (path.includes('/presentation/') && /from ['"].*(?:\/infrastructure\/|\/core\/)/.test(source)) {
    violations.push(`${path}: presentación debe entrar por application, no por infrastructure/core`)
  }
  if (path.startsWith('pages/') && /(?:useApi\(|\$fetch|\/infrastructure\/|\/core\/)/.test(source)) {
    violations.push(`${path}: las rutas solo deben declarar metadatos y montar una vista`)
  }
}

if (violations.length) {
  console.error(`Arquitectura inválida:\n- ${violations.join('\n- ')}`)
  process.exit(1)
}

console.log('Arquitectura: OK')
