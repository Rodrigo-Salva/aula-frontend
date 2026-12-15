<script setup lang="ts">
import { ArrowLeft, GraduationCap, RefreshCw } from '@lucide/vue'

const props = defineProps<{ error: { statusCode?: number, statusMessage?: string, message?: string } }>()
const notFound = computed(() => props.error.statusCode === 404)
async function goHome() { await clearError({ redirect: '/' }) }
async function retry() { await clearError(); if (import.meta.client) window.location.reload() }
</script>

<template>
  <main class="error-page">
    <section class="error-card">
      <div class="error-mark"><GraduationCap :size="34" /></div>
      <span class="error-code">{{ error.statusCode || 500 }}</span>
      <h1>{{ notFound ? 'No encontramos esta página' : 'Algo no salió como esperábamos' }}</h1>
      <p>{{ notFound ? 'El enlace puede haber cambiado o no estar disponible para tu cuenta.' : 'Tus datos están seguros. Puedes volver al inicio o intentar cargar nuevamente.' }}</p>
      <details v-if="!notFound && error.message"><summary>Detalle técnico</summary><code>{{ error.message }}</code></details>
      <div class="error-actions"><button class="button button--secondary" @click="goHome"><ArrowLeft :size="17" /> Volver al inicio</button><button v-if="!notFound" class="button" @click="retry"><RefreshCw :size="17" /> Reintentar</button></div>
    </section>
  </main>
</template>

<style scoped>
.error-page{display:grid;min-height:100vh;place-items:center;padding:24px;background:radial-gradient(circle at 80% 15%,rgba(244,200,117,.2),transparent 34%),#102d25}.error-card{width:min(560px,100%);padding:42px;border-radius:24px;background:#fbfbf8;box-shadow:0 30px 90px rgba(0,0,0,.25);text-align:center}.error-mark{display:grid;width:64px;height:64px;margin:auto;place-items:center;border-radius:20px;background:#f4c875;color:#17382f}.error-code{display:block;margin-top:24px;color:var(--primary);font-weight:800;letter-spacing:.12em}.error-card h1{margin:8px 0 12px;font-size:clamp(27px,6vw,40px);letter-spacing:-.04em}.error-card>p{margin:0 auto;color:var(--muted);line-height:1.65}.error-card details{margin-top:20px;padding:11px;border-radius:10px;background:#f1f2ed;color:var(--muted);font-size:12px;text-align:left}.error-card code{display:block;margin-top:8px;overflow-wrap:anywhere}.error-actions{display:flex;justify-content:center;gap:10px;margin-top:28px}@media(max-width:520px){.error-card{padding:30px 22px}.error-actions{flex-direction:column}.error-actions .button{width:100%}}
</style>
