import { useApiClient } from '~/core/http/useApiClient'
import type { SchoolBrand } from '../domain/auth.types'
import { brandColors, DEFAULT_ACCENT } from '../domain/brand'
import { createAuthRepository } from '../infrastructure/auth.repository'

/** Nombre, color y logo del colegio, compartidos por el menú y la pantalla de ingreso. */
export function useSchoolBrand() {
  const brand = useState<SchoolBrand>('school-brand', () => ({ name: 'Aula', accent: DEFAULT_ACCENT, logo_url: null }))
  const logo = useState<string | null>('school-logo', () => null)
  const repository = createAuthRepository(useApiClient())

  async function load() {
    try {
      brand.value = (await repository.branding())?.data ?? brand.value
      // Se descarga como archivo para enviar la cabecera del colegio, que una etiqueta <img> no puede mandar.
      const next = brand.value.logo_url ? URL.createObjectURL(await repository.logo()) : null
      if (logo.value) URL.revokeObjectURL(logo.value)
      logo.value = next
    }
    // Sin identidad se conserva la predeterminada: no debe bloquear el ingreso.
    catch { /* se mantiene lo último cargado */ }

    // En <html> para que alcance también a los modales, que se montan fuera del diseño.
    for (const [name, value] of Object.entries(brandColors(brand.value.accent)))
      value ? document.documentElement.style.setProperty(name, value) : document.documentElement.style.removeProperty(name)
  }

  return { brand, logo, load }
}
