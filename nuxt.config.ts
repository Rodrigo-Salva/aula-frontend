const developmentConnectSources = process.env.NODE_ENV === 'development'
  ? ['http://127.0.0.1:*', 'http://localhost:*', 'ws:', 'wss:']
  : []

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: true },
  devServer: { port: 5173 },
  ssr: false,
  modules: ['nuxt-security'],
  security: {
    strict: true,
    headers: {
      contentSecurityPolicy: {
        'connect-src': ["'self'", 'https:', ...developmentConnectSources],
        'frame-ancestors': ["'none'"],
        'img-src': ["'self'", 'data:', 'blob:'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
      },
      referrerPolicy: 'strict-origin-when-cross-origin',
    },
  },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      titleTemplate: '%s · Aula',
      meta: [
        { name: 'description', content: 'Plataforma de gestión escolar Aula' },
        { name: 'theme-color', content: '#176b52' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', href: '/icons/aula.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/icons/aula-maskable.svg' },
      ],
    },
  },
  runtimeConfig: {
    public: {
      apiBase: '/api/v1',
      platformApiBase: '/api/platform/v1',
      schoolSlug: 'demo',
    },
  },
  typescript: {
    typeCheck: true,
    strict: true,
  },
})
