<script setup lang="ts">
import { BookOpenCheck, CircleDollarSign, FileText } from '@lucide/vue'
import type { Enrollment } from '~/modules/enrollments/domain/enrollment.types'
import { downloadBlob } from '~/shared/utils/download'
import type { FamilyStudent } from '../../domain/family.types'
import { useFamilyGateway } from '../../application/useFamilyGateway'

const family = useFamilyGateway()
const { show } = useToast()
const { date } = useFormat()
const students = ref<FamilyStudent[]>([])
const loading = ref(true)

onMounted(async () => {
  try { students.value = (await family.students()).data }
  catch (error) { show('No pudimos cargar tu portal', (error as Error).message, 'error') }
  finally { loading.value = false }
})

async function download(enrollment: Enrollment, type: 'certificate' | 'report' | 'statement') {
  try {
    const blob = type === 'certificate' ? await family.certificatePdf(enrollment.id) : type === 'report' ? await family.reportCardPdf(enrollment.id) : await family.statementPdf(enrollment.id)
    downloadBlob(blob, `${type}-${enrollment.code}.pdf`)
    show('Documento descargado', type === 'certificate' ? 'Constancia de matrícula' : type === 'report' ? 'Libreta de notas' : 'Estado de cuenta')
  }
  catch (error) { show('No se pudo descargar el documento', (error as Error).message, 'error') }
}
</script>

<template>
  <div>
    <AppPageHeader title="Mi familia" description="Información escolar y documentos de los estudiantes vinculados a tu cuenta." />
    <div v-if="loading" class="entity-grid"><div v-for="i in 2" :key="i" class="card skeleton" style="height:260px" /></div>
    <div v-else-if="students.length" class="family-grid">
      <article v-for="student in students" :key="student.id" class="card family-card">
        <header><div class="family-avatar">{{ student.first_name.charAt(0) }}{{ student.last_name.charAt(0) }}</div><div><h3>{{ student.full_name }}</h3><p>Documento {{ student.document }}</p></div></header>
        <div v-if="student.enrollments?.length" class="enrollment-summary"><strong>{{ student.enrollments[0]?.classroom?.label }}</strong><span>Año {{ student.enrollments[0]?.academic_year?.name }} · Desde {{ date(student.enrollments[0]?.enrolled_on) }}</span></div>
        <div v-if="student.enrollments?.[0]" class="family-actions">
          <button @click="download(student.enrollments[0], 'report')"><BookOpenCheck :size="19" /><span>Libreta</span></button>
          <button @click="download(student.enrollments[0], 'certificate')"><FileText :size="19" /><span>Constancia</span></button>
          <button @click="download(student.enrollments[0], 'statement')"><CircleDollarSign :size="19" /><span>Estado de cuenta</span></button>
        </div>
      </article>
    </div>
    <section v-else class="card"><AppEmptyState title="No hay estudiantes vinculados" text="Solicita a administración que vincule a tus estudiantes con esta cuenta." /></section>
  </div>
</template>

<style scoped>
.family-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.family-card{padding:23px}.family-card header{display:flex;align-items:center;gap:14px}.family-card h3{margin:0 0 4px}.family-card p{margin:0;color:var(--muted)}.family-avatar{display:grid;width:54px;height:54px;place-items:center;border-radius:17px;background:var(--primary);color:#fff;font-family:Manrope;font-weight:800}.enrollment-summary{display:grid;gap:4px;margin:22px 0;padding:16px;border-radius:13px;background:var(--primary-soft)}.enrollment-summary span{color:var(--muted);font-size:12px}.family-actions{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.family-actions>button{display:grid;place-items:center;gap:6px;padding:12px 8px;border:1px solid var(--line);border-radius:11px;background:#fff;color:var(--muted);cursor:pointer}.family-actions>button:hover{border-color:var(--primary);color:var(--primary)}.family-actions span{font-size:12px;font-weight:700}@media(max-width:800px){.family-grid{grid-template-columns:1fr}}
</style>
