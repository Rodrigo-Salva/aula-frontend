<script setup lang="ts">
import { Download, RefreshCw, WifiOff, X } from '@lucide/vue'

interface InstallPromptEvent extends Event { prompt: () => Promise<void>, userChoice: Promise<{ outcome: string }> }
const online = useState('pwa-online', () => true)
const installEvent = useState<Event | null>('pwa-install-event', () => null)
const updateReady = useState('pwa-update-ready', () => false)
const dismissed = ref(false)

async function install() {
  const event = installEvent.value as InstallPromptEvent | null
  if (!event) return
  await event.prompt()
  const choice = await event.userChoice
  if (choice.outcome === 'accepted') installEvent.value = null
}

async function update() {
  const registration = await navigator.serviceWorker.getRegistration()
  registration?.waiting?.postMessage({ type: 'SKIP_WAITING' })
}
</script>

<template>
  <div class="pwa-notices" aria-live="polite">
    <div v-if="!online" class="pwa-notice offline"><WifiOff :size="17" /><span>Sin conexión. Puedes consultar las pantallas ya cargadas.</span></div>
    <div v-else-if="updateReady" class="pwa-notice"><RefreshCw :size="17" /><span>Hay una versión nueva de Aula.</span><button @click="update">Actualizar</button></div>
    <div v-else-if="installEvent && !dismissed" class="pwa-notice"><Download :size="17" /><span>Instala Aula para abrirlo como aplicación.</span><button @click="install">Instalar</button><button class="close" aria-label="Cerrar" @click="dismissed = true"><X :size="15" /></button></div>
  </div>
</template>

<style scoped>
.pwa-notices{position:fixed;right:18px;bottom:18px;z-index:120;max-width:min(420px,calc(100vw - 36px))}.pwa-notice{display:flex;align-items:center;gap:9px;padding:11px 13px;border:1px solid #b9d2c8;border-radius:12px;background:#f2fbf7;color:#174d3c;box-shadow:var(--shadow);font-size:13px}.pwa-notice.offline{border-color:#e3c3bf;background:#fff3f1;color:var(--danger)}.pwa-notice span{flex:1}.pwa-notice button{border:0;background:none;color:inherit;font-weight:800;cursor:pointer}.pwa-notice .close{display:grid;padding:2px}
</style>
