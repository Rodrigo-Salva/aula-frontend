<script setup lang="ts">
import { BookOpen, CalendarRange, DoorOpen, Plus } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import { useAcademicGateway } from '../../application/useAcademicGateway'
import RequirementsModal from '../components/RequirementsModal.vue'
import type { AcademicTerm, AcademicYear, Classroom, Course } from '../../domain/academic.types'

const academic = useAcademicGateway()
const { show } = useToast()
const { prompt: requestReason } = useActionDialog()
const { date, grade } = useFormat()
const tab = ref<'years' | 'classrooms' | 'courses'>('years')
const years = ref<AcademicYear[]>([])
const classrooms = ref<Classroom[]>([])
const courses = ref<Course[]>([])
const loading = ref(true)
const saving = ref(false)
const modalOpen = ref(false)
const termsOpen = ref(false)
const editing = ref<AcademicYear | Classroom | Course | null>(null)
const terms = ref<AcademicTerm[]>([])
const selectedYear = ref<AcademicYear | null>(null)
const requirementsYear = ref<AcademicYear | null>(null)
const yearForm = reactive({ name: '', starts_on: '', ends_on: '', is_open: true })
const roomForm = reactive({ academic_year_id: null as number | null, level: 'Primaria', grade: 1, section: 'A', capacity: 30, tutor: '', courses: [] as number[] })
const courseForm = reactive({ name: '', description: '' })

async function load() {
  loading.value = true
  try { const [a, b, c] = await Promise.all([academic.years(), academic.classrooms(), academic.courses()]); years.value = a.data; classrooms.value = b.data; courses.value = c.data }
  catch (error) { show('No pudimos cargar la gestión académica', (error as Error).message, 'error') }
  finally { loading.value = false }
}
onMounted(load)
function prepare(item?: AcademicYear | Classroom | Course) {
  editing.value = item || null
  if (tab.value === 'years') { const value = item as AcademicYear | undefined; Object.assign(yearForm, value ? { name: value.name, starts_on: value.starts_on, ends_on: value.ends_on, is_open: value.is_open } : { name: String(new Date().getFullYear() + 1), starts_on: '', ends_on: '', is_open: true }) }
  if (tab.value === 'classrooms') { const value = item as Classroom | undefined; Object.assign(roomForm, value ? { academic_year_id: value.academic_year_id, level: value.level, grade: value.grade, section: value.section, capacity: value.capacity, tutor: value.tutor || '', courses: value.courses?.map(course => course.id) || [] } : { academic_year_id: years.value.find(year => year.is_open)?.id || years.value[0]?.id || null, level: 'Primaria', grade: 1, section: 'A', capacity: 30, tutor: '', courses: [] }) }
  if (tab.value === 'courses') { const value = item as Course | undefined; Object.assign(courseForm, value ? { name: value.name, description: value.description || '' } : { name: '', description: '' }) }
  modalOpen.value = true
}
async function save() {
  saving.value = true
  try {
    if (tab.value === 'years') editing.value ? await academic.updateYear(editing.value.id, yearForm) : await academic.createYear(yearForm)
    if (tab.value === 'classrooms') editing.value ? await academic.updateClassroom(editing.value.id, roomForm) : await academic.createClassroom(roomForm)
    if (tab.value === 'courses') editing.value ? await academic.updateCourse(editing.value.id, courseForm) : await academic.createCourse(courseForm)
    modalOpen.value = false; await load(); show('Gestión académica actualizada', 'Los cambios quedaron guardados.')
  }
  catch (error) { show('Revisa los datos', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
async function openTerms(year: AcademicYear) { selectedYear.value = year; try { terms.value = (await academic.terms(year.id)).data; termsOpen.value = true } catch (error) { show('No pudimos cargar bimestres', (error as Error).message, 'error') } }
async function saveTermDates(term: AcademicTerm) { try { await academic.updateTermDates(term.id, { starts_on: term.starts_on, ends_on: term.ends_on }); show('Fechas actualizadas', term.name) } catch (error) { show('No se pudieron guardar', (error as Error).message, 'error') } }
async function termStatus(term: AcademicTerm, status: AcademicTerm['status']) { const reason = status === 'open' ? await requestReason({title:`Reabrir ${term.name}`,text:'Las calificaciones volverán a ser editables. El motivo quedará registrado en auditoría.',confirmLabel:'Reabrir bimestre',input:{label:'Motivo de reapertura',placeholder:'Explica por qué debe reabrirse',required:true,multiline:true}}) : undefined; if (status === 'open' && !reason) return; try { await academic.updateTermStatus(term.id, status, reason || undefined); terms.value = (await academic.terms(term.academic_year_id)).data; show('Estado actualizado', term.name) } catch (error) { show('No se pudo cambiar el estado', (error as Error).message, 'error') } }
</script>

<template><div>
  <AppPageHeader title="Gestión académica" description="Años escolares, bimestres, secciones y catálogo de cursos."><button class="button" @click="prepare()"><Plus :size="18" /> Crear {{ tab === 'years' ? 'año' : tab === 'classrooms' ? 'sección' : 'curso' }}</button></AppPageHeader>
  <div class="tabs" role="tablist"><button class="tab" :class="{'tab--active':tab==='years'}" @click="tab='years'"><CalendarRange :size="16" /> Años</button><button class="tab" :class="{'tab--active':tab==='classrooms'}" @click="tab='classrooms'"><DoorOpen :size="16" /> Secciones</button><button class="tab" :class="{'tab--active':tab==='courses'}" @click="tab='courses'"><BookOpen :size="16" /> Cursos</button></div>
  <div v-if="loading" class="entity-grid"><div v-for="i in 6" :key="i" class="card skeleton" style="height:160px" /></div>
  <div v-else-if="tab==='years'" class="entity-grid"><article v-for="year in years" :key="year.id" class="card entity-card"><div class="entity-card-head"><div><h3>Año escolar {{year.name}}</h3><p>{{date(year.starts_on)}} — {{date(year.ends_on)}}</p></div><span class="badge" :class="year.is_open?'badge--success':''">{{year.is_open?'Abierto':'Cerrado'}}</span></div><footer class="entity-card-footer"><button class="link-button" @click="openTerms(year)">Gestionar bimestres</button><button class="link-button" @click="requirementsYear=year">Documentos requeridos</button><button class="link-button" @click="prepare(year)">Editar</button></footer></article><AppEmptyState v-if="!years.length" title="No hay años escolares" /></div>
  <div v-else-if="tab==='classrooms'" class="entity-grid"><article v-for="room in classrooms" :key="room.id" class="card entity-card"><div class="entity-card-head"><div><h3>{{room.level}} {{grade(room.level,room.grade)}} “{{room.section}}”</h3><p>Año {{room.academic_year?.name}} · Tutor: {{room.tutor||'Sin asignar'}}</p></div><span class="badge badge--info">{{room.occupied||0}}/{{room.capacity}}</span></div><footer class="entity-card-footer"><span>{{room.courses?.length||0}} cursos</span><button class="link-button" @click="prepare(room)">Editar</button></footer></article><AppEmptyState v-if="!classrooms.length" title="No hay secciones" /></div>
  <div v-else class="entity-grid"><article v-for="course in courses" :key="course.id" class="card entity-card"><div class="entity-card-head"><div><h3>{{course.name}}</h3><p>{{course.description||'Sin descripción'}}</p></div><BookOpen :size="20" class="entity-icon" /></div><footer class="entity-card-footer"><span>{{course.classrooms_count||0}} secciones</span><button class="link-button" @click="prepare(course)">Editar</button></footer></article><AppEmptyState v-if="!courses.length" title="No hay cursos" /></div>

  <RequirementsModal :year="requirementsYear" @close="requirementsYear=null" />

  <AppModal :open="modalOpen" :title="editing?'Editar registro':'Nuevo registro'" @close="modalOpen=false"><form @submit.prevent="save"><div v-if="tab==='years'" class="form-grid"><div class="field"><label>Año</label><input v-model="yearForm.name" pattern="\d{4}" required></div><label class="check-row"><input v-model="yearForm.is_open" type="checkbox"> Año abierto</label><div class="field"><label>Inicio</label><input v-model="yearForm.starts_on" type="date" required></div><div class="field"><label>Fin</label><input v-model="yearForm.ends_on" type="date" required></div></div><div v-else-if="tab==='classrooms'" class="form-grid"><div class="field"><label>Año</label><select v-model.number="roomForm.academic_year_id" required><option v-for="year in years" :key="year.id" :value="year.id">{{year.name}}</option></select></div><div class="field"><label>Nivel</label><select v-model="roomForm.level"><option>Inicial</option><option>Primaria</option><option>Secundaria</option></select></div><div class="field"><label>Grado/edad</label><input v-model.number="roomForm.grade" type="number" min="1" max="6" required></div><div class="field"><label>Sección</label><input v-model.trim="roomForm.section" required></div><div class="field"><label>Capacidad</label><input v-model.number="roomForm.capacity" type="number" min="1" max="100" required></div><div class="field"><label>Tutor</label><input v-model.trim="roomForm.tutor"></div><div class="field field--full"><label>Cursos asignados</label><select v-model="roomForm.courses" multiple><option v-for="course in courses" :key="course.id" :value="course.id">{{course.name}}</option></select></div></div><div v-else class="form-grid"><div class="field field--full"><label>Nombre</label><input v-model.trim="courseForm.name" required></div><div class="field field--full"><label>Descripción</label><textarea v-model.trim="courseForm.description" /></div></div><div class="form-actions"><button type="button" class="button button--secondary" @click="modalOpen=false">Cancelar</button><button class="button" :disabled="saving">{{saving?'Guardando…':'Guardar'}}</button></div></form></AppModal>

  <AppModal :open="termsOpen" :title="`Bimestres ${selectedYear?.name||''}`" description="Ajusta fechas, cierra y publica resultados." @close="termsOpen=false"><div class="term-list"><article v-for="term in terms" :key="term.id"><div><strong>{{term.name}}</strong><span class="badge" :class="term.status==='published'?'badge--success':term.status==='closed'?'badge--warning':''">{{term.status}}</span></div><div class="term-dates"><input v-model="term.starts_on" type="date" :disabled="term.status!=='open'"><input v-model="term.ends_on" type="date" :disabled="term.status!=='open'"><button v-if="term.status==='open'" class="button button--secondary button--small" @click="saveTermDates(term)">Guardar fechas</button></div><div class="term-actions"><button v-if="term.status==='open'" class="button button--small" @click="termStatus(term,'closed')">Cerrar</button><button v-if="term.status==='closed'" class="button button--small" @click="termStatus(term,'published')">Publicar</button><button v-if="term.status!=='open'" class="button button--secondary button--small" @click="termStatus(term,'open')">Reabrir</button></div></article></div></AppModal>
</div></template>

<style scoped>.tab{display:flex;align-items:center;gap:7px}.entity-icon{color:var(--primary)}.link-button{border:0;background:none;color:var(--primary);font-weight:700;cursor:pointer}.check-row{display:flex;align-items:center;gap:8px}.check-row input{min-height:auto}.term-list{display:grid;gap:10px}.term-list article{display:grid;gap:10px;padding:13px;border:1px solid var(--line);border-radius:11px}.term-list article>div:first-child,.term-dates,.term-actions{display:flex;align-items:center;gap:8px}.term-list article>div:first-child{justify-content:space-between}.term-dates input{flex:1;min-width:0}.term-actions{justify-content:flex-end}@media(max-width:600px){.term-dates{align-items:stretch;flex-direction:column}}</style>
