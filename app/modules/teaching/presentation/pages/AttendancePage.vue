<script setup lang="ts">
import { CalendarDays, ClipboardCheck, Save } from '@lucide/vue'
import { todayLocal } from '~/shared/utils/date'
import type { AttendanceSheet } from '../../domain/teaching.types'
import { useTeachingGateway } from '../../application/useTeachingGateway'

const teaching = useTeachingGateway()
const { show } = useToast()
const data = ref<AttendanceSheet | null>(null)
const classroomId = ref('')
const selectedDate = ref(todayLocal())
const loading = ref(true)
const saving = ref(false)
type AttendanceRow = { status: string, note: string, correction_reason: string, original: string }
const rows = reactive<Record<number, AttendanceRow>>({})

// Solo cuenta la última carga: una respuesta atrasada no debe pisar otra fecha o sección.
let latestLoad = 0
async function load() {
  const request = ++latestLoad
  loading.value = true
  try {
    const sheet = (await teaching.attendance({ classroom_id: classroomId.value || undefined, on_date: selectedDate.value })).data
    if (request !== latestLoad) return
    data.value = sheet
    Object.keys(rows).forEach(key => delete rows[Number(key)])
    for (const enrollment of data.value.enrollments) {
      const record = enrollment.attendances?.[0]
      rows[enrollment.id] = { status: record?.status || 'present', note: record?.note || '', correction_reason: '', original: `${record?.status || ''}|${record?.note || ''}` }
    }
  }
  catch (error) {
    if (request !== latestLoad) return
    if (data.value) data.value.enrollments = []
    show('No pudimos cargar asistencia', (error as Error).message, 'error')
  }
  finally { if (request === latestLoad) loading.value = false }
}
watch([classroomId, selectedDate], load)
onMounted(load)
async function save() {
  if (!classroomId.value) return
  saving.value = true
  try {
    const payload = Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, { status: row.status, note: row.note || undefined, correction_reason: row.original && row.original !== `${row.status}|${row.note}` ? row.correction_reason || undefined : undefined }]))
    await teaching.saveAttendance({ classroom_id: Number(classroomId.value), on_date: selectedDate.value, rows: payload })
    await load(); show('Asistencia guardada', 'La lista diaria quedó actualizada.')
  }
  catch (error) { show('No se pudo guardar', (error as Error).message, 'error') }
  finally { saving.value = false }
}
function changed(id: number) { const row = rows[id]; return Boolean(row?.original && row.original !== `${row.status}|${row.note}`) }
function row(id: number): AttendanceRow { return rows[id] ?? { status: 'present', note: '', correction_reason: '', original: '' } }
function updateRow(id: number, field: 'status' | 'note' | 'correction_reason', event: Event) {
  const current = rows[id]
  if (current) current[field] = (event.target as HTMLInputElement).value
}
</script>

<template><div>
  <AppPageHeader title="Asistencia" description="Registra y corrige la lista diaria de cada sección."><button v-if="data?.classroom && data.enrollments.length" class="button" :disabled="saving || loading" @click="save"><Save :size="18" /> {{ saving ? 'Guardando…' : 'Guardar asistencia' }}</button></AppPageHeader>
  <div class="toolbar"><div class="toolbar-group"><select v-model="classroomId" class="select"><option value="">Selecciona una sección</option><option v-for="room in data?.classrooms" :key="room.id" :value="String(room.id)">{{ room.label }} · {{ room.academic_year?.name }}</option></select><input v-model="selectedDate" type="date" :max="todayLocal()"></div></div>
  <section class="card">
    <div v-if="loading" class="card-body"><div class="skeleton" style="height:300px" /></div>
    <div v-else-if="data?.classroom && data.enrollments.length" class="table-wrap"><table class="data-table"><thead><tr><th>Estudiante</th><th>Documento</th><th>Estado</th><th>Nota</th><th>Motivo de corrección</th></tr></thead><tbody>
      <tr v-for="item in data.enrollments" :key="item.id"><td><div class="table-person"><div class="avatar"><ClipboardCheck :size="17" /></div><div><strong>{{ item.student?.full_name }}</strong><span>{{ item.code }}</span></div></div></td><td>{{ item.student?.document }}</td><td><select :value="row(item.id).status" @change="updateRow(item.id,'status',$event)"><option value="present">Presente</option><option value="absent">Falta</option><option value="late">Tardanza</option><option value="excused">Justificada</option></select></td><td><input :value="row(item.id).note" :required="row(item.id).status === 'excused'" placeholder="Observación" @input="updateRow(item.id,'note',$event)"></td><td><input v-if="changed(item.id)" :value="row(item.id).correction_reason" required placeholder="Explica la corrección" @input="updateRow(item.id,'correction_reason',$event)"><span v-else class="secondary">—</span></td></tr>
    </tbody></table></div>
    <AppEmptyState v-else :title="classroomId ? 'No hay estudiantes para esta fecha' : 'Elige una sección'" :text="classroomId ? 'La lista está vacía en la fecha seleccionada.' : 'Selecciona una sección y una fecha para registrar asistencia.'"><CalendarDays /></AppEmptyState>
  </section>
</div></template>

<style scoped>.data-table select,.data-table input{min-width:140px}.data-table input{min-height:38px}</style>
