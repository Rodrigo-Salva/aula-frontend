<script setup lang="ts">
import { LogOut, Menu } from '@lucide/vue'
import NotificationBell from '~/modules/communications/presentation/components/NotificationBell.vue'
import GlobalSearch from '~/modules/students/presentation/components/GlobalSearch.vue'

defineEmits<{ toggleMenu: [] }>()
const { user, logout, can } = useAuth()
const route = useRoute()

const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    '/': 'Panel general', '/students': 'Estudiantes', '/enrollments': 'Matrículas',
    '/billing': 'Caja y pagos', '/attendance': 'Asistencia', '/grades': 'Calificaciones',
    '/academic': 'Gestión académica', '/teachers': 'Docentes', '/users': 'Usuarios',
    '/settings': 'Configuración', '/portal': 'Mi familia', '/roles': 'Roles y permisos',
    '/admissions': 'Admisiones', '/announcements': 'Comunicados',
    '/audit': 'Auditoría',
  }
  return titles[route.path] || 'Aula'
})

const today = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
</script>

<template>
  <header class="topbar">
    <div class="topbar-left">
      <button class="icon-button menu-button" aria-label="Abrir menú" @click="$emit('toggleMenu')">
        <Menu :size="21" />
      </button>
      <div>
        <p class="eyebrow">{{ today }}</p>
        <h1>{{ pageTitle }}</h1>
      </div>
    </div>
    <div class="topbar-actions">
      <GlobalSearch v-if="can('students.view')" />
      <NotificationBell v-if="can('communications.view')" />
      <NuxtLink to="/profile" class="topbar-user">{{ user?.name }}</NuxtLink>
      <button class="icon-button" aria-label="Cerrar sesión" title="Cerrar sesión" @click="logout">
        <LogOut :size="19" />
      </button>
    </div>
  </header>
</template>
