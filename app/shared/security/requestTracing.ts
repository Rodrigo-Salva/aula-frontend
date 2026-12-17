export function attachRequestId(headers: Headers): void {
  if (import.meta.client && typeof globalThis.crypto?.randomUUID === 'function') {
    headers.set('X-Request-ID', globalThis.crypto.randomUUID())
  }
}
