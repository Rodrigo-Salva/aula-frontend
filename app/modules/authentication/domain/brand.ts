export const DEFAULT_ACCENT = '#176b52'

/** Variables de color derivadas del color del colegio; `null` deja las del tema. */
export function brandColors(accent?: string | null): Record<string, string | null> {
  const custom = Boolean(accent && /^#[0-9a-f]{6}$/i.test(accent) && accent.toLowerCase() !== DEFAULT_ACCENT)
  return {
    '--primary': custom ? accent! : null,
    '--primary-dark': custom ? `color-mix(in srgb, ${accent} 78%, black)` : null,
    '--primary-soft': custom ? `color-mix(in srgb, ${accent} 12%, white)` : null,
  }
}
