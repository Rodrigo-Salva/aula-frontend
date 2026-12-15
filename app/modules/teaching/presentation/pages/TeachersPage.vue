<script setup lang="ts">
import { CalendarClock, GraduationCap, Plus, Trash2 } from '@lucide/vue'
import type { ApiList, ApiValidationError } from '~/shared/api/contracts'
import type { Classroom, Course } from '~/modules/academic/domain/academic.types'
import { useAcademicGateway } from '~/modules/academic/application/useAcademicGateway'
import type { Lesson, Teacher } from '../../domain/teaching.types'
import { useTeachingGateway } from '../../application/useTeachingGateway'

const teaching = useTeachingGateway()
const academic = useAcademicGateway()
const { show } = useToast()
const { confirm: confirmAction } = useActionDialog()
const rows = ref<Teacher[]>([])
const meta = ref<ApiList<Teacher>['meta']>()
const loading = ref(true)
const saving = ref(false)
const page = ref(1)
const modalOpen = ref(false)
const scheduleOpen = ref(false)
const editing = ref<Teacher | null>(null)
const lessons = ref<Lesson[]>([])
const classrooms = ref<Classroom[]>([])
const courses = ref<Course[]>([])
const form = reactive({ document: '', name: '', email: '', phone: '', specialty: '', active: true })
const lessonForm = reactive({ classroom_id: null as number|null, course_id: null as number|null, teacher_id: null as number|null, weekday: 1, starts_at: '08:00', ends_at: '09:00' })
const weekdays=['','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
async function load() { loading.value = true; try { const response = await teaching.teachers({ page: page.value, per_page: 25 }); rows.value = response.data; meta.value = response.meta } catch (error) { show('No pudimos cargar docentes', (error as Error).message, 'error') } finally { loading.value = false } }
onMounted(load)
function changePage(value: number) { page.value = value; load() }
function prepare(item?: Teacher) { editing.value = item || null; Object.assign(form, item ? { document: item.document, name: item.name, email: item.email || '', phone: item.phone || '', specialty: item.specialty || '', active: item.active } : { document: '', name: '', email: '', phone: '', specialty: '', active: true }); modalOpen.value = true }
async function save() {
  saving.value = true
  try { if (editing.value) await teaching.updateTeacher(editing.value.id, form); else await teaching.createTeacher(form); modalOpen.value = false; await load(); show(editing.value ? 'Docente actualizado' : 'Docente registrado', 'La ficha quedó guardada.') }
  catch (error) { show('Revisa los datos', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
async function openSchedule(){scheduleOpen.value=true;try{const [lessonRows,roomRows,courseRows]=await Promise.all([teaching.lessons(),academic.classrooms(),academic.courses()]);lessons.value=lessonRows.data;classrooms.value=roomRows.data;courses.value=courseRows.data}catch(error){show('No se pudo cargar el horario',(error as Error).message,'error')}}
async function saveLesson(){saving.value=true;try{await teaching.createLesson(lessonForm);lessons.value=(await teaching.lessons()).data;show('Clase programada','El sistema verificó cruces de aula y docente.')}catch(error){show('No se pudo programar',(error as Error).message,'error')}finally{saving.value=false}}
async function removeLesson(id:number){if(!await confirmAction({title:'Retirar clase',text:'La clase desaparecerá del horario. Esta acción no elimina al docente, curso ni sección.',confirmLabel:'Retirar clase',tone:'danger'}))return;try{await teaching.deleteLesson(id);lessons.value=lessons.value.filter(item=>item.id!==id);show('Clase retirada','El horario fue actualizado.')}catch(error){show('No se pudo retirar',(error as Error).message,'error')}}
</script>

<template><div>
  <AppPageHeader title="Docentes" description="Directorio del equipo docente y carga horaria."><button class="button button--secondary" @click="openSchedule"><CalendarClock :size="18" /> Gestionar horario</button><button class="button" @click="prepare()"><Plus :size="18" /> Nuevo docente</button></AppPageHeader>
  <section class="card"><div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div><div v-else-if="rows.length" class="table-wrap"><table class="data-table"><thead><tr><th>Docente</th><th>Documento</th><th>Especialidad</th><th>Contacto</th><th>Clases</th><th>Estado</th><th /></tr></thead><tbody>
    <tr v-for="teacher in rows" :key="teacher.id"><td><div class="table-person"><div class="avatar"><GraduationCap :size="17" /></div><div><strong>{{ teacher.name }}</strong><span>{{ teacher.email || 'Sin correo' }}</span></div></div></td><td>{{ teacher.document }}</td><td>{{ teacher.specialty || '—' }}</td><td>{{ teacher.phone || '—' }}</td><td>{{ teacher.lessons_count || 0 }}</td><td><span class="badge" :class="teacher.active ? 'badge--success' : 'badge--danger'">{{ teacher.active ? 'Activo' : 'Inactivo' }}</span></td><td><button class="button button--secondary button--small" @click="prepare(teacher)">Editar</button></td></tr>
  </tbody></table></div><AppEmptyState v-else title="No hay docentes" /><AppPagination :meta="meta" @change="changePage" /></section>
  <AppModal :open="modalOpen" :title="editing ? 'Editar docente' : 'Nuevo docente'" description="Información profesional y de contacto." @close="modalOpen = false"><form @submit.prevent="save"><div class="form-grid"><div class="field"><label>Documento</label><input v-model.trim="form.document" required maxlength="20"></div><div class="field"><label>Nombre completo</label><input v-model.trim="form.name" required></div><div class="field"><label>Correo</label><input v-model.trim="form.email" type="email"></div><div class="field"><label>Teléfono</label><input v-model.trim="form.phone"></div><div class="field field--full"><label>Especialidad</label><input v-model.trim="form.specialty"></div><label class="check-row field--full"><input v-model="form.active" type="checkbox"> Docente activo</label></div><div class="form-actions"><button type="button" class="button button--secondary" @click="modalOpen = false">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar docente' }}</button></div></form></AppModal>
  <AppModal :open="scheduleOpen" title="Horario académico" description="Programa clases; se rechazan automáticamente los cruces de aula o docente." @close="scheduleOpen=false"><form @submit.prevent="saveLesson"><div class="form-grid"><div class="field"><label>Sección</label><select v-model.number="lessonForm.classroom_id" required><option :value="null" disabled>Selecciona</option><option v-for="room in classrooms" :key="room.id" :value="room.id">{{room.academic_year?.name}} · {{room.label}}</option></select></div><div class="field"><label>Curso</label><select v-model.number="lessonForm.course_id" required><option :value="null" disabled>Selecciona</option><option v-for="course in courses" :key="course.id" :value="course.id">{{course.name}}</option></select></div><div class="field"><label>Docente</label><select v-model.number="lessonForm.teacher_id" required><option :value="null" disabled>Selecciona</option><option v-for="teacher in rows.filter(item=>item.active)" :key="teacher.id" :value="teacher.id">{{teacher.name}}</option></select></div><div class="field"><label>Día</label><select v-model.number="lessonForm.weekday" required><option v-for="day in 6" :key="day" :value="day">{{weekdays[day]}}</option></select></div><div class="field"><label>Inicio</label><input v-model="lessonForm.starts_at" type="time" required></div><div class="field"><label>Fin</label><input v-model="lessonForm.ends_at" type="time" required></div></div><div class="form-actions"><button class="button" :disabled="saving"><Plus :size="16"/> Agregar clase</button></div></form><div class="schedule-list"><article v-for="lesson in lessons" :key="lesson.id"><div><strong>{{weekdays[lesson.weekday]}} · {{lesson.starts_at.slice(0,5)}}–{{lesson.ends_at.slice(0,5)}}</strong><span>{{lesson.classroom?.label}} · {{lesson.course?.name}} · {{lesson.teacher?.name}}</span></div><button class="icon-button danger" title="Retirar clase" @click="removeLesson(lesson.id)"><Trash2 :size="16"/></button></article><p v-if="!lessons.length" class="secondary">Todavía no hay clases programadas.</p></div></AppModal>
</div></template>

<style scoped>.check-row{display:flex;align-items:center;gap:8px}.check-row input{min-height:auto}.schedule-list{display:grid;gap:7px;margin-top:18px;max-height:300px;overflow:auto}.schedule-list article{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--surface-soft);border-radius:9px}.schedule-list article div{display:grid;gap:3px}.schedule-list span{font-size:12px;color:var(--muted)}.danger{color:var(--danger)}</style>
