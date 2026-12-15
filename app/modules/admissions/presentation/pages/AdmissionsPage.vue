<script setup lang="ts">
import { Check, Download, Eye, FileCheck, Plus, Search, Upload, UserRoundCheck, X } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import { formatDate, formatGrade } from '~/shared/utils/format'
import { useAdmissions } from '../../application/useAdmissions'
import type { AdmissionApplication, AdmissionStatus } from '../../domain/admission.types'

const { can } = useAuth()
const { show } = useToast()
const { prompt: requestReason } = useActionDialog()
const state = useAdmissions()
const { applications, years, classrooms, meta, selected, editing, loading, saving, query, statusFilter, yearFilter, page, errors, form } = state
const formOpen = ref(false)
const detailOpen = ref(false)
const busy = ref(false)
const evaluation = reactive({ criterion: '', score: 0, max_score: 20, note: '' })
const documentForm = reactive<{ kind: string, file: File | null }>({ kind: 'dni', file: null })
const enrollment = reactive<{ classroom_id: number | null, enrolled_on: string }>({ classroom_id: null, enrolled_on: '' })
let searchTimer: ReturnType<typeof setTimeout> | undefined

const statusLabels: Record<AdmissionStatus, string> = {
  draft: 'Borrador', submitted: 'Presentada', under_review: 'En revisión', accepted: 'Aceptada', rejected: 'Rechazada', enrolled: 'Matriculada',
}
const nextStatuses: Record<AdmissionStatus, AdmissionStatus[]> = {
  draft: ['submitted'], submitted: ['under_review', 'rejected'], under_review: ['accepted', 'rejected'], accepted: ['under_review'], rejected: ['submitted'], enrolled: [],
}
const availableClassrooms = computed(() => classrooms.value.filter(classroom => selected.value
  && classroom.academic_year_id === selected.value.academic_year.id
  && classroom.level === selected.value.level
  && classroom.grade === selected.value.grade
  && (classroom.occupied || 0) < classroom.capacity))

async function load() {
  try { await state.load() }
  catch (error) { show('No pudimos cargar las admisiones', (error as Error).message, 'error') }
}

onMounted(async () => {
  try { await Promise.all([state.loadCatalog(), load()]) }
  catch (error) { show('No pudimos cargar los catálogos', (error as Error).message, 'error') }
})
watch([query, statusFilter, yearFilter], () => {
  clearTimeout(searchTimer)
  page.value = 1
  searchTimer = setTimeout(load, 300)
})

function openCreate() { state.prepareCreate(); formOpen.value = true }
function openEdit(application: AdmissionApplication) { state.prepareEdit(application); detailOpen.value = false; formOpen.value = true }
async function openDetail(application: AdmissionApplication) {
  try { await state.select(application); detailOpen.value = true }
  catch (error) { show('No pudimos abrir la postulación', (error as Error).message, 'error') }
}
async function save() {
  try {
    await state.save()
    formOpen.value = false
    show(editing.value ? 'Postulación actualizada' : 'Postulación registrada', 'Los datos se guardaron correctamente.')
  }
  catch (error) { show('Revisa los datos', (error as ApiValidationError).message, 'error') }
}
async function run(action: () => Promise<void>, success: string) {
  busy.value = true
  try { await action(); show(success, 'La operación se completó correctamente.'); return true }
  catch (error) { show('No se pudo completar', (error as Error).message, 'error'); return false }
  finally { busy.value = false }
}
async function updateStatus(status: AdmissionStatus) {
  await run(() => state.changeStatus(status), `Postulación ${statusLabels[status].toLowerCase()}`)
}
async function addEvaluation() {
  if (await run(() => state.evaluate(evaluation), 'Evaluación registrada')) Object.assign(evaluation, { criterion: '', score: 0, max_score: 20, note: '' })
}
async function uploadDocument() {
  if (!documentForm.file) return
  if (await run(() => state.uploadDocument(documentForm.kind, documentForm.file!), 'Documento cargado')) documentForm.file = null
}
async function enrollApplicant() {
  if (!enrollment.classroom_id) return
  await run(() => state.enroll(enrollment.classroom_id!, enrollment.enrolled_on), 'Estudiante matriculado')
}
async function reviewAdmissionDocument(id: number, status: 'approved' | 'rejected') {
  const note = status === 'rejected' ? await requestReason({ title: 'Rechazar documento de admisión', text: 'La observación quedará visible en el expediente del postulante.', confirmLabel: 'Rechazar documento', tone: 'danger', input: { label: 'Observación del rechazo', placeholder: 'Indica qué debe corregirse', required: true, multiline: true } }) : undefined
  if (status === 'rejected' && !note) return
  await run(() => state.reviewDocument(id, status, note || undefined), status === 'approved' ? 'Documento aprobado' : 'Documento rechazado')
}
async function downloadAdmissionDocument(id: number, filename: string) {
  try { await state.downloadDocument(id, filename); show('Documento descargado', filename) }
  catch (error) { show('No se pudo descargar', (error as Error).message, 'error') }
}
function setFile(event: Event) { documentForm.file = (event.target as HTMLInputElement).files?.[0] || null }
function changePage(value: number) { page.value = value; load() }
</script>

<template>
  <div>
    <AppPageHeader title="Admisiones" description="Postulantes, evaluación documental, decisión y matrícula en un solo flujo.">
      <button v-if="can('admissions.manage')" class="button" @click="openCreate"><Plus :size="18" /> Nueva postulación</button>
    </AppPageHeader>

    <div class="toolbar">
      <div class="toolbar-group">
        <div class="search-box"><Search :size="18" /><input v-model="query" placeholder="Nombre o documento"></div>
        <select v-model="statusFilter" class="select"><option value="">Todos los estados</option><option v-for="(label, value) in statusLabels" :key="value" :value="value">{{ label }}</option></select>
        <select v-model="yearFilter" class="select"><option value="">Todos los años</option><option v-for="year in years" :key="year.id" :value="year.id">{{ year.name }}</option></select>
      </div>
      <span class="secondary">{{ meta?.total || 0 }} postulaciones</span>
    </div>

    <section class="card">
      <div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div>
      <div v-else-if="applications.length" class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Postulante</th><th>Año y grado</th><th>Apoderado</th><th>Ingreso</th><th>Estado</th><th /></tr></thead>
          <tbody><tr v-for="application in applications" :key="application.id">
            <td><div class="table-person"><div class="avatar">{{ application.applicant.first_name.charAt(0) }}</div><div><strong>{{ application.applicant.full_name }}</strong><span>{{ application.applicant.document }}</span></div></div></td>
            <td><strong>{{ application.academic_year.name }}</strong><span class="secondary">{{ application.level }} · {{ formatGrade(application.level, application.grade) }}</span></td>
            <td>{{ application.applicant.guardian_name }}<span class="secondary">{{ application.applicant.guardian_phone }}</span></td>
            <td>{{ formatDate(application.created_at) }}</td>
            <td><span class="badge" :class="application.status === 'accepted' || application.status === 'enrolled' ? 'badge--success' : application.status === 'rejected' ? 'badge--danger' : ''">{{ statusLabels[application.status] }}</span></td>
            <td><button class="icon-button" aria-label="Ver postulación" @click="openDetail(application)"><Eye :size="18" /></button></td>
          </tr></tbody>
        </table>
      </div>
      <AppEmptyState v-else title="No hay postulaciones" text="Registra una nueva postulación o cambia los filtros." />
      <AppPagination :meta="meta" @change="changePage" />
    </section>

    <AppModal :open="formOpen" :title="editing ? 'Editar postulación' : 'Nueva postulación'" description="Datos del postulante, apoderado y vacante solicitada." @close="formOpen = false">
      <form @submit.prevent="save"><div class="form-grid">
        <div class="field"><label>Documento</label><input v-model.trim="form.document" required><span v-if="errors.document" class="field-error">{{ errors.document[0] }}</span></div>
        <div class="field"><label>Nacimiento</label><input v-model="form.birth_date" type="date" required><span v-if="errors.birth_date" class="field-error">{{ errors.birth_date[0] }}</span></div>
        <div class="field"><label>Nombres</label><input v-model.trim="form.first_name" required></div><div class="field"><label>Apellidos</label><input v-model.trim="form.last_name" required></div>
        <div class="field field--full"><label>Apoderado</label><input v-model.trim="form.guardian_name" required></div>
        <div class="field"><label>Teléfono</label><input v-model.trim="form.guardian_phone" required></div><div class="field"><label>Correo</label><input v-model.trim="form.guardian_email" type="email"></div>
        <div class="field field--full"><label>Dirección</label><input v-model.trim="form.address"></div>
        <div class="field"><label>Año académico</label><select v-model.number="form.academic_year_id" required><option v-for="year in years" :key="year.id" :value="year.id">{{ year.name }}</option></select></div>
        <div class="field"><label>Nivel</label><select v-model="form.level"><option>Inicial</option><option>Primaria</option><option>Secundaria</option></select></div>
        <div class="field"><label>Grado</label><input v-model.number="form.grade" type="number" min="1" max="6" required></div>
        <div v-if="!editing" class="field"><label>Registro inicial</label><select v-model="form.status"><option value="draft">Guardar borrador</option><option value="submitted">Presentar ahora</option></select></div>
        <div class="field field--full"><label>Observaciones</label><textarea v-model.trim="form.notes" /></div>
      </div><div class="form-actions"><button type="button" class="button button--secondary" @click="formOpen = false">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar postulación' }}</button></div></form>
    </AppModal>

    <AppModal :open="detailOpen" :title="selected?.applicant.full_name || 'Postulación'" description="Expediente de admisión y acciones del proceso." @close="detailOpen = false">
      <div v-if="selected" class="admission-detail">
        <div class="summary-grid"><div><span>Documento</span><strong>{{ selected.applicant.document }}</strong></div><div><span>Vacante</span><strong>{{ selected.academic_year.name }} · {{ formatGrade(selected.level, selected.grade) }}</strong></div><div><span>Apoderado</span><strong>{{ selected.applicant.guardian_name }}</strong></div><div><span>Estado</span><strong>{{ statusLabels[selected.status] }}</strong></div></div>
        <div v-if="can('admissions.manage')" class="action-row">
          <button v-if="selected.status !== 'enrolled'" class="button button--secondary button--small" @click="openEdit(selected)">Editar ficha</button>
          <button v-for="status in nextStatuses[selected.status]" :key="status" class="button button--small" :class="status === 'rejected' ? 'button--danger' : ''" :disabled="busy" @click="updateStatus(status)">{{ statusLabels[status] }}</button>
        </div>

        <section class="detail-section"><h3>Evaluaciones</h3>
          <div v-if="selected.evaluations?.length" class="record-list"><div v-for="item in selected.evaluations" :key="item.id"><FileCheck :size="18" /><div><strong>{{ item.criterion }} · {{ item.score }}/{{ item.max_score }}</strong><span>{{ item.note || formatDate(item.created_at) }}</span></div></div></div><p v-else class="secondary">Aún no hay evaluaciones.</p>
          <form v-if="can('admissions.manage') && !['draft', 'enrolled'].includes(selected.status)" class="inline-form" @submit.prevent="addEvaluation"><input v-model.trim="evaluation.criterion" placeholder="Criterio" required><input v-model.number="evaluation.score" type="number" min="0" step="0.01" placeholder="Puntaje" required><input v-model.number="evaluation.max_score" type="number" min="1" step="0.01" placeholder="Máximo" required><input v-model.trim="evaluation.note" placeholder="Nota"><button class="button button--small" :disabled="busy"><Check :size="16" /> Evaluar</button></form>
        </section>

        <section class="detail-section"><h3>Documentos</h3>
          <div v-if="selected.documents?.length" class="record-list"><div v-for="document in selected.documents" :key="document.id"><FileCheck :size="18" /><div><strong>{{ document.kind }} · {{ document.original_name }}</strong><span>{{ document.status }}<template v-if="document.review_note"> · {{ document.review_note }}</template></span></div><div class="record-actions"><button class="icon-button" title="Descargar" @click="downloadAdmissionDocument(document.id, document.original_name)"><Download :size="17" /></button><template v-if="can('admissions.manage') && document.status === 'pending'"><button class="icon-button success" title="Aprobar" @click="reviewAdmissionDocument(document.id, 'approved')"><Check :size="17" /></button><button class="icon-button danger" title="Rechazar" @click="reviewAdmissionDocument(document.id, 'rejected')"><X :size="17" /></button></template></div></div></div><p v-else class="secondary">Aún no hay documentos.</p>
          <form v-if="can('admissions.manage') && selected.status !== 'enrolled'" class="inline-form" @submit.prevent="uploadDocument"><select v-model="documentForm.kind"><option value="dni">DNI</option><option value="birth_certificate">Partida de nacimiento</option><option value="report_card">Libreta</option><option value="other">Otro</option></select><input type="file" accept=".pdf,.jpg,.jpeg,.png" required @change="setFile"><button class="button button--small" :disabled="busy || !documentForm.file"><Upload :size="16" /> Cargar</button></form>
        </section>

        <section v-if="can('admissions.manage') && selected.status === 'accepted'" class="detail-section"><h3>Formalizar matrícula</h3><form class="inline-form" @submit.prevent="enrollApplicant"><select v-model.number="enrollment.classroom_id" required><option :value="null" disabled>Selecciona una sección</option><option v-for="classroom in availableClassrooms" :key="classroom.id" :value="classroom.id">{{ classroom.label }} · {{ classroom.occupied || 0 }}/{{ classroom.capacity }}</option></select><input v-model="enrollment.enrolled_on" type="date"><button class="button button--small" :disabled="busy || !enrollment.classroom_id"><UserRoundCheck :size="16" /> Matricular</button></form><p v-if="!availableClassrooms.length" class="field-error">No existen secciones compatibles con vacantes disponibles.</p></section>
      </div>
    </AppModal>
  </div>
</template>

<style scoped>
.admission-detail { display: grid; gap: 22px; }
.summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.summary-grid > div { display: grid; gap: 4px; padding: 12px; border: 1px solid var(--line); border-radius: 10px; }
.summary-grid span { color: var(--muted); font-size: 12px; }
.action-row, .inline-form, .record-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.detail-section { padding-top: 18px; border-top: 1px solid var(--line); }
.detail-section h3 { margin: 0 0 12px; font-size: 15px; }
.record-list { display: grid; gap: 8px; margin-bottom: 12px; }
.record-list > div { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 9px; background: var(--surface-soft); }
.record-list > div > div:nth-child(2) { display: grid; flex: 1; gap: 2px; }
.record-list span { color: var(--muted); font-size: 12px; }
.inline-form input, .inline-form select { flex: 1 1 120px; min-width: 0; }
.success { color: var(--success); }.danger { color: var(--danger); }
@media (max-width: 640px) { .summary-grid { grid-template-columns: 1fr; } }
</style>
