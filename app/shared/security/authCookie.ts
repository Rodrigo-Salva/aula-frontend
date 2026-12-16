export function authCookieOptions() {
  return {
    sameSite: 'strict' as const,
    secure: import.meta.env.PROD,
    maxAge: 60 * 60 * 12,
    path: '/',
  }
}
