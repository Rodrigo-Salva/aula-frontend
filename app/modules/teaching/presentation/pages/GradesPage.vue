<script setup lang="ts">
import { BookOpenCheck, Plus, Save, Settings2, Trash2 } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import { useTeachingGateway } from '../../application/useTeachingGateway'
import type { Competency, CompetencyPayload, CompetencySheet, GradeSheet } from '../../domain/teaching.types'

const teaching = useTeachingGateway()
const { show } = useToast()
const { confirm: confirmAction } = useActionDialog()
const { can } = useAuth()
const data = ref<GradeSheet | null>(null)
const competencyData = ref<CompetencySheet | null>(null)
const classroomId = ref('')
const courseId = ref('')
const term = ref('1')
const loading = ref(true)
const saving = ref(false)
const catalogOpen = ref(false)
const editing = ref<Competency | null>(null)
const competencyForm = reactive<CompetencyPayload>({ academic_year_id: 0, course_id: 0, code: '', name: '', description: '', weight: 1, position: 1, active: true, criteria: [] })
const criteriaText = ref('')
const scores = reactive<Record<number, Record<number, { mark: string, feedback: string }>>>({})
const marks = ['AD', 'A', 'B', 'C']

function scoreFor(enrollmentId: number, competencyId: number) {
  let row = scores[enrollmentId]
  if (!row) { row = {}; scores[enrollmentId] = row }
  let score = row[competencyId]
  if (!score) { score = { mark: '', feedback: '' }; row[competencyId] = score }
  return score
}

// Solo cuenta la última carga: una respuesta atrasada no debe pisar otro curso o bimestre.
let latestLoad = 0
async function loadBase() {
  const request = ++latestLoad
  loading.value = true
  try {
    const sheet = (await teaching.grades({ classroom_id: classroomId.value || undefined, course_id: courseId.value || undefined, term: term.value })).data
    if (request !== latestLoad) return
    data.value = sheet
    if (classroomId.value && courseId.value) await loadCompetencies()
    else competencyData.value = null
  }
  catch (error) {
    if (request !== latestLoad) return
    competencyData.value = null
    show('No pudimos cargar calificaciones', (error as Error).message, 'error')
  }
  finally { if (request === latestLoad) loading.value = false }
}

async function loadCompetencies() {
  const request = latestLoad
  const sheet = (await teaching.competencyGrades({ classroom_id: classroomId.value, course_id: courseId.value, term: term.value })).data
  if (request !== latestLoad) return
  competencyData.value = sheet
  Object.keys(scores).forEach(key => delete scores[Number(key)])
  for (const enrollment of competencyData.value.enrollments) {
    scores[enrollment.id] = {}
    for (const competency of competencyData.value.competencies) {
      const current = enrollment.competency_scores?.find(item => item.competency_id === competency.id)
      Object.assign(scoreFor(enrollment.id, competency.id), { mark: current?.mark || '', feedback: current?.feedback || '' })
    }
  }
}

watch(classroomId, () => { courseId.value = ''; loadBase() })
watch([courseId, term], loadBase)
onMounted(loadBase)

async function saveScores() {
  if (!competencyData.value) return
  saving.value = true
  try {
    const rows = Object.fromEntries(Object.entries(scores).map(([enrollmentId, values]) => [enrollmentId, { scores: values }]))
    await teaching.saveCompetencyGrades({ classroom_id: Number(classroomId.value), course_id: Number(courseId.value), term: Number(term.value), rows })
    await loadBase()
    show('Calificaciones guardadas', 'El consolidado general se recalculó automáticamente.')
  }
  catch (error) { show('No se pudieron guardar', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}

function prepareCompetency(item?: Competency) {
  editing.value = item || null
  const classroom = data.value?.classroom
  Object.assign(competencyForm, item ? {
    academic_year_id: item.academic_year_id, course_id: item.course_id, code: item.code, name: item.name,
    description: item.description || '', weight: item.weight, position: item.position, active: item.active, criteria: item.criteria,
  } : {
    academic_year_id: classroom?.academic_year_id || 0, course_id: Number(courseId.value), code: '', name: '', description: '',
    weight: 1, position: (competencyData.value?.competencies.length || 0) + 1, active: true, criteria: [],
  })
  criteriaText.value = (item?.criteria || []).map(criterion => criterion.name).join('\n')
  catalogOpen.value = true
}

async function saveCompetency() {
  saving.value = true
  try {
    competencyForm.criteria = criteriaText.value.split('\n').map(value => value.trim()).filter(Boolean).map((name, index) => ({ name, position: index + 1 }))
    if (editing.value) await teaching.updateCompetency(editing.value.id, competencyForm)
    else await teaching.createCompetency(competencyForm)
    catalogOpen.value = false
    await loadCompetencies()
    show(editing.value ? 'Competencia actualizada' : 'Competencia creada', 'El catálogo curricular quedó actualizado.')
  }
  catch (error) { show('Revisa la competencia', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}

async function removeCompetency(item: Competency) {
  if (!await confirmAction({ title: `Eliminar ${item.code}`, text: 'Se retirará la competencia del catálogo. No podrás deshacer esta acción.', confirmLabel: 'Eliminar competencia', tone: 'danger' })) return
  try { await teaching.deleteCompetency(item.id); await loadCompetencies(); show('Competencia eliminada', 'El catálogo quedó actualizado.') }
  catch (error) { show('No se pudo eliminar', (error as Error).message, 'error') }
}
</script>

<template>
  <div>
    <AppPageHeader title="Calificaciones por competencias" description="Registra niveles de logro, retroalimentación y consolidado por curso y bimestre.">
      <button v-if="can('academic.manage') && data?.classroom && courseId" class="button button--secondary" @click="prepareCompetency()"><Plus :size="18" /> Nueva competencia</button>
      <button v-if="competencyData?.competencies.length && competencyData.editable" class="button" :disabled="saving || loading" @click="saveScores"><Save :size="18" /> {{ saving ? 'Guardando…' : 'Guardar registro' }}</button>
    </AppPageHeader>
    <div class="toolbar"><div class="toolbar-group">
      <select v-model="classroomId" class="select"><option value="">Selecciona una sección</option><option v-for="room in data?.classrooms" :key="room.id" :value="String(room.id)">{{ room.label }}</option></select>
      <select v-model="courseId" class="select" :disabled="!data?.classroom"><option value="">Selecciona un curso</option><option v-for="course in data?.classroom?.courses" :key="course.id" :value="String(course.id)">{{ course.name }}</option></select>
      <select v-model="term" class="select"><option v-for="n in 4" :key="n" :value="String(n)">{{ n }}.° bimestre</option></select>
    </div><span v-if="competencyData && !competencyData.editable" class="badge badge--danger">Bimestre cerrado</span></div>

    <section class="card">
      <div v-if="loading" class="card-body"><div class="skeleton" style="height:300px" /></div>
      <div v-else-if="competencyData?.competencies.length && competencyData.enrollments.length" class="table-wrap competency-table"><table class="data-table"><thead><tr><th class="student-column">Estudiante</th><th v-for="competency in competencyData.competencies" :key="competency.id"><button class="competency-heading" :disabled="!can('academic.manage')" @click="prepareCompetency(competency)"><span>{{ competency.code }}</span>{{ competency.name }}<small>Peso {{ competency.weight }}</small></button></th><th>Consolidado</th></tr></thead><tbody>
        <tr v-for="item in competencyData.enrollments" :key="item.id"><td><div class="table-person"><div class="avatar"><BookOpenCheck :size="17" /></div><div><strong>{{ item.student?.full_name }}</strong><span>{{ item.student?.document }}</span></div></div></td>
          <td v-for="competency in competencyData.competencies" :key="competency.id"><div class="score-cell"><select v-model="scoreFor(item.id, competency.id).mark" :disabled="!competencyData.editable"><option value="">—</option><option v-for="mark in marks" :key="mark">{{ mark }}</option></select><input v-model.trim="scoreFor(item.id, competency.id).feedback" :disabled="!competencyData.editable" placeholder="Retroalimentación"></div></td>
          <td><span v-if="data?.enrollments.find(row => row.id === item.id)?.grades?.[0]?.mark" class="mark">{{ data?.enrollments.find(row => row.id === item.id)?.grades?.[0]?.mark }}</span><span v-else class="secondary">Pendiente</span></td>
        </tr>
      </tbody></table></div>
      <div v-else-if="competencyData && !competencyData.competencies.length" class="card-body empty-catalog"><Settings2 :size="34" /><h3>Configura las competencias del curso</h3><p>Agrega las competencias y criterios que se evaluarán durante el año.</p><button v-if="can('academic.manage')" class="button" @click="prepareCompetency()"><Plus :size="18" /> Crear primera competencia</button></div>
      <AppEmptyState v-else :title="courseId ? 'No hay estudiantes' : 'Elige sección y curso'" text="Selecciona los filtros para abrir el registro de evaluación." />
    </section>

    <section v-if="competencyData?.competencies.length && can('academic.manage')" class="catalog-list"><article v-for="item in competencyData.competencies" :key="item.id"><div><strong>{{ item.code }} · {{ item.name }}</strong><span>{{ item.criteria.length }} criterios · peso {{ item.weight }}</span></div><button class="icon-button danger" title="Eliminar" @click="removeCompetency(item)"><Trash2 :size="17" /></button></article></section>

    <AppModal :open="catalogOpen" :title="editing ? 'Editar competencia' : 'Nueva competencia'" description="Define el desempeño curricular y sus criterios observables." @close="catalogOpen = false">
      <form @submit.prevent="saveCompetency"><div class="form-grid">
        <div class="field"><label>Código</label><input v-model.trim="competencyForm.code" required maxlength="30"></div><div class="field"><label>Posición</label><input v-model.number="competencyForm.position" type="number" min="1" required></div>
        <div class="field field--full"><label>Nombre</label><input v-model.trim="competencyForm.name" required></div>
        <div class="field field--full"><label>Descripción</label><textarea v-model.trim="competencyForm.description" /></div>
        <div class="field"><label>Peso del consolidado</label><input v-model.number="competencyForm.weight" type="number" min="0.01" max="100" step="0.01" required></div>
        <label class="check-row"><input v-model="competencyForm.active" type="checkbox"> Competencia activa</label>
        <div class="field field--full"><label>Criterios (uno por línea)</label><textarea v-model="criteriaText" rows="5" placeholder="Expresa ideas con claridad&#10;Organiza información relevante" /></div>
      </div><div class="form-actions"><button type="button" class="button button--secondary" @click="catalogOpen = false">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar competencia' }}</button></div></form>
    </AppModal>
  </div>
</template>

<style scoped>
.competency-table { max-width: 100%; }.competency-table table { min-width: 900px; }.student-column { min-width: 230px; }
.competency-heading { display: grid; gap: 3px; max-width: 220px; border: 0; background: none; color: inherit; text-align: left; cursor: pointer; }.competency-heading:disabled { cursor: default; }.competency-heading span { color: var(--primary); font-size: 11px; }.competency-heading small { color: var(--muted); font-weight: 400; }
.score-cell { display: grid; min-width: 180px; gap: 6px; }.score-cell select { font-weight: 800; }.score-cell input { min-height: 34px; font-size: 12px; }
.mark { display: grid; width: 36px; height: 36px; place-items: center; border-radius: 10px; background: var(--primary-soft); color: var(--primary); font-weight: 800; }
.empty-catalog { display: grid; justify-items: center; gap: 8px; padding: 54px 20px; text-align: center; }.empty-catalog h3,.empty-catalog p { margin: 0; }.empty-catalog p { color: var(--muted); }
.catalog-list { display: grid; gap: 8px; margin-top: 14px; }.catalog-list article { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); }.catalog-list article div { display: grid; gap: 3px; }.catalog-list span { color: var(--muted); font-size: 12px; }
.check-row { display: flex; align-items: center; gap: 8px; align-self: end; min-height: 42px; }.check-row input { min-height: auto; }.danger { color: var(--danger); }
</style>
