<script setup lang="ts">
import { BookOpenCheck } from '@lucide/vue'
import type { FamilyEnrollment } from '../../domain/family.types'
import { gradeRows } from '../../domain/portal'

const props = defineProps<{ enrollment: FamilyEnrollment }>()
const terms = computed(() => props.enrollment.academic_year?.terms ?? [])
const rows = computed(() => gradeRows(props.enrollment.grades))
const published = (number: number) => terms.value.some(term => term.number === number && term.status === 'published')
</script>

<template>
  <div v-if="rows.length" class="table-wrap">
    <table class="data-table">
      <thead><tr><th>Curso</th><th v-for="term in terms" :key="term.id">{{ term.name }}</th></tr></thead>
      <tbody>
        <tr v-for="row in rows" :key="row.course">
          <td><strong>{{ row.course }}</strong></td>
          <td v-for="term in terms" :key="term.id">
            <template v-if="row.terms[term.number]">
              <span class="mark">{{ row.terms[term.number]?.mark }}</span>
              <small v-if="row.terms[term.number]?.comment">{{ row.terms[term.number]?.comment }}</small>
            </template>
            <span v-else class="secondary">{{ published(term.number) ? '—' : 'Sin publicar' }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <AppEmptyState v-else title="Aún no hay notas publicadas" text="Las verás aquí cuando el colegio publique un bimestre."><BookOpenCheck /></AppEmptyState>
</template>

<style scoped>
.mark{display:inline-grid;width:36px;height:36px;place-items:center;border-radius:10px;background:var(--primary-soft);color:var(--primary);font-weight:800}small{display:block;max-width:220px;margin-top:5px;color:var(--muted)}
</style>
