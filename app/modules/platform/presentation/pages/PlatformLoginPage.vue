<script setup lang="ts">
import { Building2, LockKeyhole, Mail } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import { usePlatformSession } from '../../application/usePlatformSession'

const { login } = usePlatformSession()
const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
async function submit() {
  loading.value = true; error.value = ''
  try { await login(email.value, password.value); await navigateTo('/platform') }
  catch (exception) { error.value = (exception as ApiValidationError).message || 'No se pudo iniciar sesión.' }
  finally { loading.value = false }
}
</script>

<template><section class="platform-login"><div class="platform-login-card"><div class="platform-logo"><Building2 :size="28" /></div><div class="platform-title"><span>Aula Central</span><h1>Administración de plataforma</h1><p>Acceso exclusivo para operadores centrales.</p></div><form @submit.prevent="submit"><div class="field"><label>Correo</label><div class="input-icon"><Mail :size="18" /><input v-model.trim="email" type="email" autocomplete="username" required></div></div><div class="field"><label>Contraseña</label><div class="input-icon"><LockKeyhole :size="18" /><input v-model="password" type="password" autocomplete="current-password" required></div></div><p v-if="error" class="field-error">{{ error }}</p><button class="button login-button" :disabled="loading">{{ loading ? 'Ingresando…' : 'Ingresar al panel central' }}</button></form><NuxtLink to="/login" class="school-link">Ir al acceso de colegios</NuxtLink></div></section></template>

<style scoped>
.platform-login{display:grid;min-height:100vh;place-items:center;padding:24px;background:radial-gradient(circle at top,#214c40,#0e2821 60%)}.platform-login-card{width:min(440px,100%);padding:34px;border-radius:22px;background:#fff;box-shadow:0 30px 80px rgba(0,0,0,.25)}.platform-logo{display:grid;width:56px;height:56px;place-items:center;border-radius:17px;background:#f4c875;color:#17382f}.platform-title{margin:20px 0 24px}.platform-title span{color:var(--primary);font-weight:800}.platform-title h1{margin:4px 0 7px;font-size:26px}.platform-title p{margin:0;color:var(--muted)}form{display:grid;gap:17px}.input-icon{position:relative}.input-icon svg{position:absolute;top:12px;left:12px;color:var(--muted)}.input-icon input{width:100%;padding-left:40px}.login-button{justify-content:center;margin-top:4px}.school-link{display:block;margin-top:20px;color:var(--muted);font-size:13px;text-align:center}.school-link:hover{color:var(--primary)}
</style>
