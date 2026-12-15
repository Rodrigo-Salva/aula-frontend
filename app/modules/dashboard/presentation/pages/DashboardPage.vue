<script setup lang="ts">
import { ArrowRight, BookOpenCheck, School, Users } from '@lucide/vue'
import { useDashboard } from '../../application/useDashboard'


const { user } = useAuth()
const dashboardRepository = useDashboard()
const { date, grade } = useFormat()
const { data, pending, error, refresh } = await useAsyncData('dashboard', dashboardRepository.summary)
const dashboard = computed(() => data.value?.data)
</script>

<template>
  <div>
    <AppPageHeader title="Así marcha el colegio" :description="`Hola, ${user?.name?.split(' ')[0]}. Este es el resumen operativo de hoy.`">
      <button class="button button--secondary" @click="() => refresh()">Actualizar</button>
    </AppPageHeader>

    <div v-if="pending" class="stats-grid">
      <div v-for="item in 3" :key="item" class="card skeleton" style="height:132px" />
    </div>
    <div v-else-if="error" class="card"><AppEmptyState title="No pudimos cargar el panel" text="Comprueba que la API de Laravel esté encendida e inténtalo otra vez." /></div>
    <template v-else-if="dashboard">
      <section class="stats-grid">
        <article class="card stat-card">
          <div><p>Estudiantes activos</p><strong>{{ dashboard.students_count }}</strong><small>Registrados en el sistema</small></div>
          <div class="stat-icon"><Users :size="23" /></div>
        </article>
        <article class="card stat-card">
          <div><p>Matrículas vigentes</p><strong>{{ dashboard.enrollments_count }}</strong><small>En años escolares abiertos</small></div>
          <div class="stat-icon stat-icon--gold"><BookOpenCheck :size="23" /></div>
        </article>
        <article class="card stat-card">
          <div><p>Años abiertos</p><strong>{{ dashboard.open_years_count }}</strong><small>Con actividad académica</small></div>
          <div class="stat-icon stat-icon--blue"><School :size="23" /></div>
        </article>
      </section>

      <section class="dashboard-grid">
        <article class="card">
          <header class="card-header">
            <div><h3>Ocupación de secciones</h3><p>Vacantes utilizadas en los años abiertos</p></div>
            <NuxtLink to="/academic" class="card-link">Ver secciones</NuxtLink>
          </header>
          <div class="card-body">
            <div v-if="dashboard.classrooms.length" class="capacity-list">
              <div v-for="room in dashboard.classrooms" :key="room.id" class="capacity-row">
                <div class="capacity-label"><strong>{{ room.level }} {{ grade(room.level, room.grade) }} “{{ room.section }}”</strong><span>{{ room.academic_year?.name }}</span></div>
                <div class="progress"><span :style="{ width: `${Math.min(100, ((room.occupied || 0) / room.capacity) * 100)}%` }" /></div>
                <div class="capacity-value">{{ room.occupied || 0 }}/{{ room.capacity }}</div>
              </div>
            </div>
            <AppEmptyState v-else title="Aún no hay secciones" text="Crea un año y sus secciones para ver la ocupación." />
          </div>
        </article>

        <article class="card">
          <header class="card-header">
            <div><h3>Matrículas recientes</h3><p>Últimos registros</p></div>
            <NuxtLink to="/enrollments" class="icon-button" aria-label="Ver matrículas"><ArrowRight :size="18" /></NuxtLink>
          </header>
          <div v-if="dashboard.recent_enrollments.length" class="recent-list">
            <NuxtLink v-for="item in dashboard.recent_enrollments" :key="item.id" to="/enrollments" class="recent-item">
              <div class="avatar">{{ item.student?.first_name.charAt(0) }}</div>
              <div><strong>{{ item.student?.full_name }}</strong><span>{{ item.classroom?.label }} · {{ date(item.enrolled_on) }}</span></div>
              <span class="badge" :class="item.status === 'active' ? 'badge--success' : 'badge--danger'">{{ item.status === 'active' ? 'Activa' : 'Anulada' }}</span>
            </NuxtLink>
          </div>
          <AppEmptyState v-else title="Sin matrículas recientes" />
        </article>
      </section>
    </template>
  </div>
</template>

<style scoped>
.recent-list { display: grid; }
.recent-item { display: grid; grid-template-columns: 38px 1fr auto; align-items: center; gap: 11px; padding: 15px 20px; border-bottom: 1px solid var(--line); transition: background .15s ease; }
.recent-item:last-child { border-bottom: 0; }
.recent-item:hover { background: #fafbf9; }
.recent-item strong, .recent-item span { display: block; }
.recent-item > div > span { margin-top: 3px; color: var(--muted); font-size: 11px; }
.recent-item .badge { font-size: 10px; }
</style>
