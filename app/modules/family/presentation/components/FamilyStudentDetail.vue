<script setup lang="ts">
import { BookOpenCheck, CircleDollarSign, FileText } from '@lucide/vue'
import { downloadBlob } from '~/shared/utils/download'
import { useFamilyGateway } from '../../application/useFamilyGateway'
import type { FamilyDetail, FamilyEnrollment } from '../../domain/family.types'
import FamilyAttendance from './FamilyAttendance.vue'
import FamilyDocuments from './FamilyDocuments.vue'
import FamilyGrades from './FamilyGrades.vue'
import FamilyPayments from './FamilyPayments.vue'
import FamilySchedule from './FamilySchedule.vue'

// El portal monta uno por alumno (`:key`), así una respuesta atrasada nunca se muestra bajo otro.
const props = defineProps<{ studentId: number }>()
const family = useFamilyGateway()
const { show } = useToast()
const { date } = useFormat()
const detail = ref<FamilyDetail | null>(null)
const failed = ref(false)
const tab = ref('grades')
const enrollmentId = ref<number | null>(null)
const tabs = [
  { key: 'grades', label: 'Notas' },
  { key: 'attendance', label: 'Asistencia' },
  { key: 'schedule', label: 'Horario' },
  { key: 'payments', label: 'Pagos' },
  { key: 'documents', label: 'Documentos' },
]
const enrollments = computed<FamilyEnrollment[]>(() => detail.value?.student.enrollments ?? [])
const enrollment = computed(() => enrollments.value.find(item => item.id === enrollmentId.value) ?? enrollments.value[0])

let latestLoad = 0
async function load(page = 1) {
  const request = ++latestLoad
  failed.value = false
  try {
    const response = (await family.student(props.studentId, page)).data
    if (request === latestLoad) detail.value = response
  }
  catch (error) {
    if (request !== latestLoad) return
    failed.value = true
    show('No pudimos cargar la información', (error as Error).message, 'error')
  }
}
onMounted(() => load())

async function download(type: 'certificate' | 'report' | 'statement') {
  const current = enrollment.value
  if (!current) return
  try {
    const blob = type === 'certificate' ? await family.certificatePdf(current.id) : type === 'report' ? await family.reportCardPdf(current.id) : await family.statementPdf(current.id)
    downloadBlob(blob, `${type}-${current.code}.pdf`)
    show('Documento descargado', type === 'certificate' ? 'Constancia de matrícula' : type === 'report' ? 'Libreta de notas' : 'Estado de cuenta')
  }
  catch (error) { show('No se pudo descargar el documento', (error as Error).message, 'error') }
}
</script>

<template>
  <section v-if="failed && !detail" class="card"><div class="card-body"><p>No se pudo cargar la información.</p><button class="button" @click="load()">Reintentar</button></div></section>
  <div v-else-if="!detail" class="card skeleton" style="height:360px" />
  <template v-else>
    <section v-if="enrollment" class="card summary">
      <div class="summary-title">
        <div><h3>{{ enrollment.classroom?.label }}</h3><p>Año {{ enrollment.academic_year?.name }} · Desde {{ date(enrollment.enrolled_on) }}<template v-if="enrollment.status === 'cancelled'"> · Matrícula anulada</template></p></div>
        <select v-if="enrollments.length > 1" v-model="enrollmentId" class="select" aria-label="Año escolar">
          <option :value="null">{{ enrollments[0]?.academic_year?.name }}</option>
          <option v-for="item in enrollments.slice(1)" :key="item.id" :value="item.id">{{ item.academic_year?.name }}</option>
        </select>
      </div>
      <div class="actions">
        <button class="button button--secondary" @click="download('report')"><BookOpenCheck :size="18" /> Libreta</button>
        <button class="button button--secondary" :disabled="enrollment.status !== 'active'" @click="download('certificate')"><FileText :size="18" /> Constancia</button>
        <button class="button button--secondary" @click="download('statement')"><CircleDollarSign :size="18" /> Estado de cuenta</button>
      </div>
    </section>

    <div class="family-tabs" role="tablist">
      <button v-for="item in tabs" :key="item.key" role="tab" :aria-selected="tab === item.key" :class="{ active: tab === item.key }" @click="tab = item.key">{{ item.label }}</button>
    </div>

    <section class="card panel" role="tabpanel">
      <FamilyAttendance v-if="tab === 'attendance'" :attendance="detail.attendance" @change="load" />
      <FamilyPayments v-else-if="tab === 'payments'" :enrollments="enrollments" />
      <FamilyDocuments v-else-if="tab === 'documents'" :student-id="studentId" />
      <AppEmptyState v-else-if="!enrollment" title="Sin matrícula" text="Este estudiante todavía no está matriculado." />
      <FamilyGrades v-else-if="tab === 'grades'" :enrollment="enrollment" />
      <FamilySchedule v-else :enrollment="enrollment" />
    </section>
  </template>
</template>

<style scoped>
.panel{overflow:hidden}.summary{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px;padding:19px 22px}.summary-title{display:flex;flex-wrap:wrap;align-items:center;gap:16px}h3{margin:0 0 4px}p{margin:0;color:var(--muted);font-size:13px}.actions{display:flex;flex-wrap:wrap;gap:8px}.family-tabs{display:flex;gap:6px;margin-bottom:12px;overflow-x:auto}.family-tabs button{padding:9px 15px;border:1px solid var(--line);border-radius:99px;background:#fff;color:var(--muted);font-weight:700;white-space:nowrap;cursor:pointer}.family-tabs button.active{border-color:var(--primary);background:var(--primary);color:#fff}
</style>
