<script setup lang="ts">
import { ClipboardCheck } from '@lucide/vue'
import type { ApiList } from '~/shared/api/contracts'
import type { FamilyAttendance } from '../../domain/family.types'

defineProps<{ attendance: ApiList<FamilyAttendance> }>()
const emit = defineEmits<{ change: [page: number] }>()
const { date } = useFormat()
const labels = {
  present: { text: 'Presente', tone: 'badge--success' },
  absent: { text: 'Falta', tone: 'badge--danger' },
  late: { text: 'Tardanza', tone: 'badge--warning' },
  excused: { text: 'Justificada', tone: 'badge--info' },
}
</script>

<template>
  <template v-if="attendance.data.length">
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Fecha</th><th>Estado</th><th>Observación</th></tr></thead>
        <tbody>
          <tr v-for="record in attendance.data" :key="record.id">
            <td>{{ date(record.on_date) }}</td>
            <td><span class="badge" :class="labels[record.status].tone">{{ labels[record.status].text }}</span></td>
            <td>{{ record.note || '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <AppPagination :meta="attendance.meta" @change="page => emit('change', page)" />
  </template>
  <AppEmptyState v-else title="Sin registros de asistencia" text="Aparecerán cuando el docente tome lista."><ClipboardCheck /></AppEmptyState>
</template>
