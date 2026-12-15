<script setup lang="ts">
import { ArrowLeft, Mail } from '@lucide/vue'
import { useAuthenticationGateway } from '../../application/useAuthenticationGateway'

const authentication = useAuthenticationGateway()
const email = ref('')
const loading = ref(false)
const sent = ref(false)
const error = ref('')
async function submit() {
  loading.value = true; error.value = ''
  try { await authentication.forgotPassword(email.value); sent.value = true }
  catch (reason) { error.value = (reason as Error).message }
  finally { loading.value = false }
}
</script>

<template><section class="auth-card">
  <NuxtLink to="/login" class="back-link"><ArrowLeft :size="17" /> Volver al ingreso</NuxtLink>
  <h1>Recuperar contraseña</h1><p>Escribe el correo de tu cuenta. Si está registrado, recibirás un enlace válido por 60 minutos.</p>
  <div v-if="sent" class="form-alert success" role="status">Revisa tu correo. Por seguridad mostramos este mensaje aunque la cuenta no exista.</div>
  <form v-else @submit.prevent="submit"><div v-if="error" class="form-alert" role="alert">{{error}}</div><div class="field"><label for="email">Correo electrónico</label><div class="input-with-icon"><Mail :size="18" /><input id="email" v-model.trim="email" type="email" autocomplete="email" required autofocus></div></div><button class="button" :disabled="loading">{{loading?'Enviando…':'Enviar enlace'}}</button></form>
</section></template>

<style scoped>.auth-card{width:min(460px,calc(100% - 32px));margin:auto;padding:32px;border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:var(--shadow)}.auth-card h1{margin:24px 0 8px}.auth-card>p{margin:0 0 24px;color:var(--muted)}form{display:grid;gap:18px}.back-link{display:flex;align-items:center;gap:6px;color:var(--primary);font-weight:700}.input-with-icon{position:relative}.input-with-icon svg{position:absolute;top:50%;left:13px;transform:translateY(-50%);color:var(--muted)}.input-with-icon input{width:100%;padding-left:42px}.form-alert{padding:12px;border-radius:10px;background:var(--danger-soft);color:var(--danger)}.success{background:var(--primary-soft);color:var(--primary)}</style>
