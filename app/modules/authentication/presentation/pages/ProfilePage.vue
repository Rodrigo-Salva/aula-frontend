<script setup lang="ts">
import { KeyRound, Laptop, LogOut, ShieldCheck, UserRound } from '@lucide/vue'
import { useAuthenticationGateway } from '../../application/useAuthenticationGateway'
import type { AuthSession } from '../../domain/auth.types'
import type { ApiValidationError } from '~/shared/api/contracts'

const { user } = useAuth()
const authentication = useAuthenticationGateway()
const { show } = useToast()
const { confirm: requestConfirmation } = useActionDialog()
const { date } = useFormat()
const saving = ref(false)
const loadingSessions = ref(true)
const sessions = ref<AuthSession[]>([])
const errors = ref<Record<string, string[]>>({})
const form = reactive({ current_password: '', password: '', password_confirmation: '' })
const twoFactorBusy = ref(false)
const setupPassword = ref('')
const twoFactorSetup = ref<{ secret: string, provisioning_uri: string } | null>(null)
const confirmationCode = ref('')
const recoveryCodes = ref<string[]>([])
const disableForm = reactive({ current_password: '', code: '' })

async function loadSessions() {
  loadingSessions.value = true
  try { sessions.value = (await authentication.sessions()).data }
  catch (error) { show('No se pudieron cargar las sesiones', (error as Error).message, 'error') }
  finally { loadingSessions.value = false }
}

async function save() {
  saving.value = true
  errors.value = {}
  try {
    await authentication.changePassword(form)
    Object.assign(form, { current_password: '', password: '', password_confirmation: '' })
    show('Contraseña actualizada', 'Tus otras sesiones fueron cerradas.')
    await loadSessions()
  }
  catch (reason) {
    const api = reason as ApiValidationError
    errors.value = api.errors || {}
    show('No se pudo actualizar', api.message, 'error')
  }
  finally { saving.value = false }
}

async function beginTwoFactor() {
  twoFactorBusy.value = true
  try {
    twoFactorSetup.value = (await authentication.setupTwoFactor(setupPassword.value)).data
    setupPassword.value = ''
    recoveryCodes.value = []
  }
  catch (error) { show('No se pudo preparar la verificación', (error as Error).message, 'error') }
  finally { twoFactorBusy.value = false }
}

async function enableTwoFactor() {
  if (!confirmationCode.value) return
  twoFactorBusy.value = true
  try {
    recoveryCodes.value = (await authentication.confirmTwoFactor(confirmationCode.value)).data.recovery_codes
    if (user.value) user.value.two_factor_enabled = true
    twoFactorSetup.value = null
    confirmationCode.value = ''
    show('Verificación activada', 'Guarda ahora tus códigos de recuperación.')
    await loadSessions()
  }
  catch (error) { show('Código no válido', (error as Error).message, 'error') }
  finally { twoFactorBusy.value = false }
}

async function copyRecoveryCodes() {
  try {
    await navigator.clipboard.writeText(recoveryCodes.value.join('\n'))
    show('Códigos copiados', 'Guárdalos en un lugar privado y fuera de este dispositivo.')
  }
  catch { show('No se pudieron copiar', 'Selecciona y copia los códigos manualmente.', 'error') }
}

async function disableTwoFactor() {
  const accepted = await requestConfirmation({
    title: 'Desactivar verificación en dos pasos',
    text: 'Tu cuenta quedará protegida únicamente por la contraseña.',
    confirmLabel: 'Desactivar',
    tone: 'danger',
  })
  if (!accepted) return
  twoFactorBusy.value = true
  try {
    await authentication.disableTwoFactor(disableForm)
    if (user.value) user.value.two_factor_enabled = false
    Object.assign(disableForm, { current_password: '', code: '' })
    recoveryCodes.value = []
    show('Verificación desactivada', 'Las demás sesiones también fueron cerradas.')
    await loadSessions()
  }
  catch (error) { show('No se pudo desactivar', (error as Error).message, 'error') }
  finally { twoFactorBusy.value = false }
}

async function revoke(session: AuthSession) {
  const accepted = await requestConfirmation({
    title: `Cerrar sesión · ${session.name}`,
    text: 'Ese dispositivo tendrá que volver a iniciar sesión.',
    confirmLabel: 'Cerrar sesión',
    tone: 'danger',
  })
  if (!accepted) return
  try {
    await authentication.revokeSession(session.id)
    show('Sesión cerrada', session.name)
    await loadSessions()
  }
  catch (error) { show('No se pudo cerrar la sesión', (error as Error).message, 'error') }
}

async function revokeOthers() {
  const accepted = await requestConfirmation({
    title: 'Cerrar las demás sesiones',
    text: 'Mantendremos únicamente este dispositivo conectado.',
    confirmLabel: 'Cerrar las demás',
    tone: 'danger',
  })
  if (!accepted) return
  try {
    await authentication.revokeOtherSessions()
    show('Sesiones cerradas', 'Solo este dispositivo permanece conectado.')
    await loadSessions()
  }
  catch (error) { show('No se pudieron cerrar las sesiones', (error as Error).message, 'error') }
}

onMounted(loadSessions)
</script>

<template>
  <div>
    <AppPageHeader title="Mi perfil" description="Datos de tu cuenta, contraseña y dispositivos conectados." />
    <div class="profile-grid">
      <section class="card card-body">
        <header class="profile-head"><div class="stat-icon"><UserRound /></div><div><h3>{{ user?.name }}</h3><p>{{ user?.email }}</p></div></header>
        <dl><div><dt>Colegio</dt><dd>{{ user?.school?.name }}</dd></div><div><dt>Rol</dt><dd>{{ user?.role_label }}</dd></div></dl>
      </section>
      <section class="card card-body">
        <header class="card-header"><div><h3>Cambiar contraseña</h3><p>Se revocarán las demás sesiones de tu cuenta.</p></div><KeyRound /></header>
        <form @submit.prevent="save">
          <div class="field"><label>Contraseña actual</label><input v-model="form.current_password" type="password" autocomplete="current-password" required><span v-if="errors.current_password" class="field-error">{{ errors.current_password[0] }}</span></div>
          <div class="field"><label>Nueva contraseña</label><input v-model="form.password" type="password" autocomplete="new-password" minlength="10" required><span v-if="errors.password" class="field-error">{{ errors.password[0] }}</span></div>
          <div class="field"><label>Confirmar nueva contraseña</label><input v-model="form.password_confirmation" type="password" autocomplete="new-password" required></div>
          <button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Actualizar contraseña' }}</button>
        </form>
      </section>
      <section class="card card-body two-factor-card">
        <header class="card-header"><div><h3>Verificación en dos pasos</h3><p>Protege tu cuenta con una aplicación de códigos temporales.</p></div><ShieldCheck /></header>
        <div v-if="recoveryCodes.length" class="recovery-panel" role="status">
          <strong>Guarda estos códigos ahora</strong>
          <p>Cada código funciona una sola vez. No volveremos a mostrarlos.</p>
          <div class="recovery-grid"><code v-for="code in recoveryCodes" :key="code">{{ code }}</code></div>
          <button class="button button--secondary" @click="copyRecoveryCodes">Copiar códigos</button>
        </div>
        <template v-else-if="twoFactorSetup">
          <ol class="setup-steps"><li>Agrega una cuenta en tu aplicación de autenticación.</li><li>Introduce esta clave manualmente: <code>{{ twoFactorSetup.secret }}</code></li><li>Confirma el código de seis dígitos.</li></ol>
          <form class="two-factor-form" @submit.prevent="enableTwoFactor"><div class="field"><label>Código temporal</label><input v-model.trim="confirmationCode" inputmode="numeric" autocomplete="one-time-code" pattern="\d{6}" maxlength="6" required></div><button class="button" :disabled="twoFactorBusy">Confirmar y activar</button></form>
        </template>
        <template v-else-if="user?.two_factor_enabled">
          <p><span class="badge badge--success">Activa</span> Se solicitará un código al iniciar sesión.</p>
          <details><summary>Desactivar verificación</summary><form class="two-factor-form" @submit.prevent="disableTwoFactor"><div class="field"><label>Contraseña actual</label><input v-model="disableForm.current_password" type="password" autocomplete="current-password" required></div><div class="field"><label>Código temporal o de recuperación</label><input v-model.trim="disableForm.code" autocomplete="one-time-code" required></div><button class="button button--danger" :disabled="twoFactorBusy">Desactivar</button></form></details>
        </template>
        <template v-else><p class="secondary">Añade una segunda comprobación además de tu contraseña.</p><form class="two-factor-form" @submit.prevent="beginTwoFactor"><div class="field"><label>Contraseña actual</label><input v-model="setupPassword" type="password" autocomplete="current-password" required></div><button class="button" :disabled="twoFactorBusy">Configurar verificación</button></form></template>
      </section>
      <section class="card card-body sessions-card">
        <header class="card-header"><div><h3>Sesiones activas</h3><p>Revisa dónde está abierta tu cuenta.</p></div><ShieldCheck /></header>
        <div v-if="loadingSessions" class="skeleton" style="height:130px" />
        <div v-else class="session-list">
          <article v-for="session in sessions" :key="session.id" class="session-row">
            <div class="session-icon"><Laptop :size="19" /></div>
            <div><strong>{{ session.name }}</strong><span>{{ session.current ? 'Este dispositivo' : `Último uso: ${date(session.last_used_at || session.created_at)}` }}</span><small v-if="session.expires_at">Vence: {{ date(session.expires_at) }}</small></div>
            <span v-if="session.current" class="badge badge--success">Actual</span>
            <button v-else class="icon-button" title="Cerrar esta sesión" aria-label="Cerrar esta sesión" @click="revoke(session)"><LogOut :size="17" /></button>
          </article>
        </div>
        <button v-if="sessions.some(session => !session.current)" class="button button--secondary" @click="revokeOthers"><LogOut :size="17" /> Cerrar las demás sesiones</button>
      </section>
    </div>
  </div>
</template>

<style scoped>
.profile-grid{display:grid;grid-template-columns:minmax(250px,.7fr) minmax(360px,1.3fr);gap:18px}.profile-head{display:flex;align-items:center;gap:14px}.profile-head h3,.profile-head p{margin:0}.profile-head p{color:var(--muted)}dl{display:grid;gap:12px;margin-top:24px}dl div{display:flex;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid var(--line)}dt{color:var(--muted)}dd{font-weight:700}form{display:grid;gap:15px}.two-factor-card,.sessions-card{grid-column:1/-1}.setup-steps{display:grid;gap:10px;padding-left:22px}.setup-steps code{display:inline-block;padding:4px 7px;border-radius:6px;background:var(--surface-soft);word-break:break-all}.two-factor-form{grid-template-columns:minmax(220px,1fr) auto;align-items:end}.recovery-panel{padding:16px;border:1px solid #e8c47a;border-radius:12px;background:#fff8e8}.recovery-panel p{margin:4px 0 14px}.recovery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:14px}.recovery-grid code{padding:8px;border-radius:7px;background:var(--surface);text-align:center}details{margin-top:14px}details summary{cursor:pointer;font-weight:700}.session-list{display:grid;margin-bottom:16px}.session-row{display:grid;grid-template-columns:40px 1fr auto;align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid var(--line)}.session-row strong,.session-row span,.session-row small{display:block}.session-row span,.session-row small{color:var(--muted);margin-top:2px}.session-icon{display:grid;place-items:center;width:38px;height:38px;border-radius:10px;background:var(--surface-soft)}@media(max-width:800px){.profile-grid{grid-template-columns:1fr}.two-factor-form{grid-template-columns:1fr}.recovery-grid{grid-template-columns:1fr}}
</style>
