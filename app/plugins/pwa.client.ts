export default defineNuxtPlugin(() => {
  const online = useState('pwa-online', () => navigator.onLine)
  const installEvent = useState<Event | null>('pwa-install-event', () => null)
  const updateReady = useState('pwa-update-ready', () => false)

  window.addEventListener('online', () => { online.value = true })
  window.addEventListener('offline', () => { online.value = false })
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    installEvent.value = event
  })
  window.addEventListener('appinstalled', () => { installEvent.value = null })

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      const registration = await navigator.serviceWorker.register('/sw.js')
      if (registration.waiting) updateReady.value = true
      registration.addEventListener('updatefound', () => {
        registration.installing?.addEventListener('statechange', () => {
          if (registration.waiting && navigator.serviceWorker.controller) updateReady.value = true
        })
      })
    })
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload())
  }
})
