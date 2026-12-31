<script setup lang="ts">
import {
  Bell, BookOpen, CalendarCheck, CircleDollarSign, ClipboardCheck, GraduationCap,
  LayoutDashboard, School, Settings, ShieldCheck, UserPlus, Users, X,
} from '@lucide/vue'
import { useSchoolBrand } from '~/modules/authentication/application/useSchoolBrand'
import { isFamilyOnly } from '~/modules/authentication/domain/authorization'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()

const route = useRoute()
const { user, can } = useAuth()
const { brand, logo, load: loadBrand } = useSchoolBrand()
onMounted(loadBrand)

const items = computed(() => {
  if (isFamilyOnly(user.value?.role, user.value?.permissions)) {
    return [
      { to: '/portal', label: 'Mi familia', icon: Users },
      { to: '/announcements', label: 'Comunicados', icon: Bell },
    ]
  }
  const all = [
    { to: '/', label: 'Inicio', icon: LayoutDashboard, show: can('students.view') && can('enrollments.view') },
    { to: '/students', label: 'Estudiantes', icon: Users, show: can('students.view') },
    { to: '/admissions', label: 'Admisiones', icon: UserPlus, show: can('admissions.view') },
    { to: '/announcements', label: 'Comunicados', icon: Bell, show: can('communications.view') },
    { to: '/enrollments', label: 'Matrículas', icon: ClipboardCheck, show: can('enrollments.view') },
    { to: '/billing', label: 'Caja y pagos', icon: CircleDollarSign, show: can('billing.view') },
    { to: '/attendance', label: 'Asistencia', icon: CalendarCheck, show: can('teaching.view') },
    { to: '/grades', label: 'Calificaciones', icon: BookOpen, show: can('teaching.view') },
    { to: '/academic', label: 'Gestión académica', icon: School, show: can('academic.manage') },
    { to: '/teachers', label: 'Docentes', icon: GraduationCap, show: can('academic.manage') },
    { to: '/users', label: 'Usuarios', icon: ShieldCheck, show: can('users.view') },
    { to: '/roles', label: 'Roles y permisos', icon: ShieldCheck, show: can('settings.manage') },
    { to: '/audit', label: 'Auditoría', icon: ShieldCheck, show: can('audit.view') },
    { to: '/settings', label: 'Configuración', icon: Settings, show: can('settings.manage') },
  ]
  return all.filter(item => item.show)
})

function active(path: string) {
  return path === '/' ? route.path === '/' : route.path.startsWith(path)
}
</script>

<template>
  <div v-if="open" class="sidebar-backdrop" @click="$emit('close')" />
  <aside class="sidebar" :class="{ 'sidebar--open': open }">
    <div class="brand">
      <div class="brand-mark"><img v-if="logo" :src="logo" alt="" class="brand-logo"><GraduationCap v-else :size="24" /></div>
      <div>
        <strong class="brand-name">{{ brand.name }}</strong>
        <span>Gestión escolar</span>
      </div>
      <button class="icon-button sidebar-close" aria-label="Cerrar menú" @click="$emit('close')">
        <X :size="20" />
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Navegación principal">
      <p class="nav-caption">Menú principal</p>
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ 'nav-item--active': active(item.to) }"
        @click="$emit('close')"
      >
        <component :is="item.icon" :size="19" />
        <span>{{ item.label }}</span>
      </NuxtLink>
    </nav>

    <div class="sidebar-profile">
      <div class="avatar">{{ user?.name?.charAt(0).toUpperCase() }}</div>
      <div class="profile-copy">
        <strong>{{ user?.name }}</strong>
        <span>{{ user?.role_label }}</span>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.brand-logo{width:100%;height:100%;border-radius:inherit;background:#fff;object-fit:contain}.brand-name{overflow-wrap:anywhere}
</style>
