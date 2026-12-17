<script setup lang="ts">
import { ShieldCheck } from '@lucide/vue'
import { usePlatformSession } from '../../application/usePlatformSession'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const { repository, user } = usePlatformSession()
const { show } = useToast()
const busy = ref(false)
const setupPassword = ref('')
const setup = ref<{ secret: string, provisioning_uri: string } | null>(null)
const confirmationCode = ref('')
const recoveryCodes = ref<string[]>([])
const disableForm = reactive({ current_password: '', code: '' })

async function beginSetup() {
  busy.value = true
  try {
    setup.value = (await repository.setupTwoFactor(setupPassword.value)).data
    setupPassword.value = ''
  }
  catch (error) { show('No se pudo preparar la verificación', (error as Error).message, 'error') }
  finally { busy.value = false }
}

async function confirmSetup() {
  busy.value = true
  try {
    recoveryCodes.value = (await repository.confirmTwoFactor(confirmationCode.value)).data.recovery_codes
    if (user.value) user.value.two_factor_enabled = true
    setup.value = null
    confirmationCode.value = ''
    show('Verificación activada', 'Guarda los códigos de recuperación antes de cerrar.')
  }
  catch (error) { show('Código no válido', (error as Error).message, 'error') }
  finally { busy.value = false }
}

async function copyCodes() {
  try {
    await navigator.clipboard.writeText(recoveryCodes.value.join('\n'))
    show('Códigos copiados', 'Guárdalos fuera de este dispositivo.')
  }
  catch { show('No se pudieron copiar', 'Selecciona los códigos manualmente.', 'error') }
}

async function disable() {
  busy.value = true
  try {
    await repository.disableTwoFactor(disableForm)
    if (user.value) user.value.two_factor_enabled = false
    Object.assign(disableForm, { current_password: '', code: '' })
    recoveryCodes.value = []
    show('Verificación desactivada', 'Las demás sesiones centrales fueron cerradas.')
    emit('close')
  }
  catch (error) { show('No se pudo desactivar', (error as Error).message, 'error') }
  finally { busy.value = false }
}
</script>

<template>
  <AppModal :open="open" title="Seguridad de la cuenta central" description="Protege el acceso que administra todos los colegios." @close="emit('close')">
    <div class="security-heading"><ShieldCheck /><p>Usa una aplicación compatible con códigos TOTP.</p></div>
    <section v-if="recoveryCodes.length" class="recovery-panel" role="status">
      <strong>Guarda estos códigos ahora</strong><p>Cada uno funciona una sola vez y no volverá a mostrarse.</p>
      <div class="recovery-grid"><code v-for="code in recoveryCodes" :key="code">{{ code }}</code></div>
      <button class="button button--secondary" @click="copyCodes">Copiar códigos</button>
    </section>
    <template v-else-if="setup">
      <ol><li>Agrega una cuenta en tu aplicación.</li><li>Clave manual: <code>{{ setup.secret }}</code></li><li>Confirma un código temporal.</li></ol>
      <form class="security-form" @submit.prevent="confirmSetup"><div class="field"><label>Código temporal</label><input v-model.trim="confirmationCode" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}" maxlength="6" required></div><button class="button" :disabled="busy">Activar</button></form>
    </template>
    <form v-else-if="user?.two_factor_enabled" class="security-form stacked" @submit.prevent="disable"><span class="badge badge--success">Verificación activa</span><div class="field"><label>Contraseña actual</label><input v-model="disableForm.current_password" type="password" autocomplete="current-password" required></div><div class="field"><label>Código temporal o de recuperación</label><input v-model.trim="disableForm.code" autocomplete="one-time-code" required></div><button class="button button--danger" :disabled="busy">Desactivar verificación</button></form>
    <form v-else class="security-form" @submit.prevent="beginSetup"><div class="field"><label>Confirma tu contraseña</label><input v-model="setupPassword" type="password" autocomplete="current-password" required></div><button class="button" :disabled="busy">Configurar verificación</button></form>
  </AppModal>
</template>

<style scoped>
.security-heading{display:flex;align-items:center;gap:10px;margin-bottom:18px;color:var(--primary)}.security-heading p{margin:0;color:var(--muted)}.security-form{display:grid;grid-template-columns:1fr auto;align-items:end;gap:14px}.security-form.stacked{grid-template-columns:1fr;align-items:stretch}.recovery-panel{padding:16px;border:1px solid #e8c47a;border-radius:12px;background:#fff8e8}.recovery-panel p{margin:5px 0 13px}.recovery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:14px}.recovery-grid code{padding:8px;border-radius:7px;background:#fff;text-align:center}ol{display:grid;gap:9px;padding-left:22px}ol code{word-break:break-all}@media(max-width:600px){.security-form,.recovery-grid{grid-template-columns:1fr}}
</style>
