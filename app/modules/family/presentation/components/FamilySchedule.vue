<script setup lang="ts">
import { CalendarDays } from '@lucide/vue'
import type { FamilyEnrollment } from '../../domain/family.types'
import { scheduleByDay } from '../../domain/portal'

const props = defineProps<{ enrollment: FamilyEnrollment }>()
const days = computed(() => scheduleByDay(props.enrollment.classroom?.lessons))
</script>

<template>
  <div v-if="days.length" class="card-body week">
    <section v-for="group in days" :key="group.day">
      <h4>{{ group.day }}</h4>
      <article v-for="lesson in group.lessons" :key="lesson.id">
        <span>{{ lesson.starts_at.slice(0, 5) }} – {{ lesson.ends_at.slice(0, 5) }}</span>
        <strong>{{ lesson.course?.name }}</strong>
        <small>{{ lesson.teacher?.name }}</small>
      </article>
    </section>
  </div>
  <AppEmptyState v-else title="Sin horario todavía" text="El colegio aún no programó las clases de esta sección."><CalendarDays /></AppEmptyState>
</template>

<style scoped>
.week{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}h4{margin:0 0 8px}article{display:grid;gap:3px;margin-bottom:8px;padding:11px;border:1px solid var(--line);border-radius:10px}article span{color:var(--primary);font-size:12px;font-weight:700}article small{color:var(--muted)}
</style>
