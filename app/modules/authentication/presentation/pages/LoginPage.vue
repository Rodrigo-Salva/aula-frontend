<script setup lang="ts">
import { Eye, EyeOff, GraduationCap, LockKeyhole, Mail, ShieldCheck } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import type { SchoolBrand } from '../../domain/auth.types'
import { homePathFor } from '../../domain/authorization'
import { useAuthenticationGateway } from '../../application/useAuthenticationGateway'


const authentication = useAuthenticationGateway()
const { login, loading } = useAuth()
const form = reactive({ email: '', password: '', two_factor_code: '' })
const twoFactorRequired = ref(false)
const showPassword = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string[]>>({})
const brand = ref<SchoolBrand>({ name: 'Aula', accent: '#176b52', logo_url: null })

onMounted(async () => {
  try {
    // Si la API responde otra cosa, se conserva la identidad por defecto en vez de dejar la pantalla en blanco.
    brand.value = (await authentication.branding())?.data ?? brand.value
  }
  catch { /* El ingreso sigue disponible con la identidad predeterminada. */ }
})

async function submit() {
  error.value = ''
  fieldErrors.value = {}
  try {
    const response = await login(form.email, form.password, 'navegador', form.two_factor_code || undefined)
    await navigateTo(homePathFor(response.data.user.role, response.data.user.permissions))
  }
  catch (reason) {
    const apiError = reason as ApiValidationError
    error.value = apiError.message || 'No pudimos iniciar sesión.'
    fieldErrors.value = apiError.errors || {}
    twoFactorRequired.value = Boolean(fieldErrors.value.two_factor_code)
  }
}
</script>

<template>
  <div class="login-page" :style="{ '--primary': brand.accent }">
    <section class="login-panel">
      <div class="login-brand">
        <div class="brand-mark"><GraduationCap :size="23" /></div>
        <strong>{{ brand.name }}</strong>
      </div>
      <div class="login-copy">
        <h1>Bienvenido de vuelta</h1>
        <p>Ingresa a tu espacio escolar para continuar con la jornada.</p>
        <form class="login-form" @submit.prevent="submit">
          <div v-if="error" class="form-alert" role="alert">{{ error }}</div>
          <div class="field">
            <label for="email">Correo electrónico</label>
            <div class="input-with-icon">
              <Mail :size="18" />
              <input id="email" v-model.trim="form.email" type="email" autocomplete="username" placeholder="nombre@colegio.edu.pe" required autofocus>
            </div>
            <span v-if="fieldErrors.email" class="field-error">{{ fieldErrors.email[0] }}</span>
          </div>
          <div v-if="twoFactorRequired" class="field">
            <label for="two_factor_code">Código de verificación</label>
            <div class="input-with-icon">
              <ShieldCheck :size="18" />
              <input id="two_factor_code" v-model.trim="form.two_factor_code" autocomplete="one-time-code" placeholder="6 dígitos o código de recuperación" required autofocus>
            </div>
            <span v-if="fieldErrors.two_factor_code" class="field-error">{{ fieldErrors.two_factor_code[0] }}</span>
          </div>
          <div class="field">
            <label for="password">Contraseña</label>
            <div class="input-with-icon password-input">
              <LockKeyhole :size="18" />
              <input id="password" v-model="form.password" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" placeholder="Tu contraseña" required>
              <button type="button" :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="showPassword = !showPassword">
                <EyeOff v-if="showPassword" :size="18" /><Eye v-else :size="18" />
              </button>
            </div>
          </div>
          <button class="button" type="submit" :disabled="loading">
            {{ loading ? 'Ingresando…' : 'Ingresar a Aula' }}
          </button>
        </form>
        <p class="login-help"><NuxtLink to="/forgot-password">¿Olvidaste tu contraseña?</NuxtLink> Solicita un enlace seguro para recuperarla.</p>
      </div>
    </section>
    <aside class="login-visual" aria-hidden="true">
      <div class="visual-mark"><GraduationCap :size="62" stroke-width="1.5" /></div>
      <div class="visual-content">
        <blockquote>Una escuela organizada deja más espacio para enseñar.</blockquote>
        <p>Matrículas, asistencia, calificaciones y pagos en un mismo lugar.</p>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.input-with-icon { position: relative; }
.input-with-icon > svg { position: absolute; top: 50%; left: 13px; z-index: 1; color: var(--muted); transform: translateY(-50%); }
.input-with-icon input { width: 100%; padding-left: 42px; }
.form-alert { padding: 11px 13px; border: 1px solid #efcbc7; border-radius: 10px; background: var(--danger-soft); color: var(--danger); font-size: 13px; }
</style>
