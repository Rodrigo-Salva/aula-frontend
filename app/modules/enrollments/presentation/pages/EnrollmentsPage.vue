<script setup lang="ts">
import { ArrowRightLeft, BookOpenCheck, Download, FileText, GraduationCap, Plus, Power, Search } from '@lucide/vue'
import type { ApiList } from '~/shared/api/contracts'
import type { Classroom } from '~/modules/academic/domain/academic.types'
import type { Student } from '~/modules/students/domain/student.types'
import { todayLocal } from '~/shared/utils/date'
import { downloadBlob } from '~/shared/utils/download'
import type { Enrollment, PromotionPreview } from '../../domain/enrollment.types'
import { useEnrollmentsGateway } from '../../application/useEnrollmentsGateway'


const enrollments = useEnrollmentsGateway()
const { show } = useToast()
const { prompt: requestReason } = useActionDialog()
const { date } = useFormat()
const rows = ref<Enrollment[]>([])
const meta = ref<ApiList<Enrollment>['meta']>()
const loading = ref(true)
const query = ref('')
const status = ref('')
const page = ref(1)
const students = ref<Student[]>([])
const classrooms = ref<Classroom[]>([])
const transferRooms = ref<Classroom[]>([])
const createOpen = ref(false)
const transferOpen = ref(false)
const promotionOpen = ref(false)
const promotionLoading = ref(false)
const promotion = ref<PromotionPreview | null>(null)
const saving = ref(false)
const selected = ref<Enrollment | null>(null)
const form = reactive({ student_id: null as number | null, classroom_id: null as number | null, enrolled_on: '', notes: '' })
const transferForm = reactive({ classroom_id: null as number | null, reason: '' })
const promotionForm = reactive({ source_id: null as number | null, target_id: null as number | null, enrolled_on: todayLocal() })
const { can } = useAuth()
let timer: ReturnType<typeof setTimeout> | undefined

async function load() {
  loading.value = true
  try {
    const response = await enrollments.list({ q: query.value || undefined, status: status.value || undefined, page: page.value, per_page: 12 })
    rows.value = response.data; meta.value = response.meta
  }
  catch (error) { show('No pudimos cargar las matrículas', (error as Error).message, 'error') }
  finally { loading.value = false }
}
watch([query, status], () => { clearTimeout(timer); page.value = 1; timer = setTimeout(load, 300) })
onMounted(async () => { await load(); try { const catalog = (await enrollments.catalog()).data; students.value = catalog.students; classrooms.value = catalog.classrooms } catch (error) { show('No se pudieron cargar los catálogos', (error as Error).message, 'error') } })
function changePage(value: number) { page.value = value; load() }

async function exportCsv() {
  try {
    const blob = await enrollments.exportCsv({ q: query.value || undefined, status: status.value || undefined })
    downloadBlob(blob, 'matriculas.csv')
    show('Exportación descargada', 'El archivo de matrículas está listo.')
  }
  catch (error) { show('No se pudo exportar', (error as Error).message, 'error') }
}

async function downloadPdf(item: Enrollment, type: 'certificate' | 'report') {
  try {
    const blob = type === 'certificate' ? await enrollments.certificatePdf(item.id) : await enrollments.reportCardPdf(item.id)
    downloadBlob(blob, `${type === 'certificate' ? 'constancia' : 'libreta'}-${item.code}.pdf`)
    show(type === 'certificate' ? 'Constancia descargada' : 'Libreta descargada', item.student?.full_name || item.code)
  }
  catch (error) { show('No se pudo generar el PDF', (error as Error).message, 'error') }
}
function prepareCreate() { Object.assign(form, { student_id: null, classroom_id: null, enrolled_on: todayLocal(), notes: '' }); createOpen.value = true }
async function createEnrollment() { saving.value = true; try { await enrollments.create(form); createOpen.value = false; await load(); show('Matrícula creada', 'El cupo y expediente quedaron actualizados.') } catch (error) { show('No se pudo matricular', (error as Error).message, 'error') } finally { saving.value = false } }
async function changeStatus(item: Enrollment) { const next = item.status === 'active' ? 'cancelled' : 'active'; const reason = next === 'cancelled' ? await requestReason({title:`Anular matrícula ${item.code}`,text:'La vacante será liberada y la operación quedará registrada.',confirmLabel:'Anular matrícula',tone:'danger',input:{label:'Motivo de anulación',placeholder:'Escribe el motivo',required:true,multiline:true}}) : undefined; if (next === 'cancelled' && !reason) return; saving.value = true; try { await enrollments.status(item.id, next, reason || undefined); await load(); show(next === 'active' ? 'Matrícula reactivada' : 'Matrícula anulada', 'El cupo fue recalculado.') } catch (error) { show('No se pudo cambiar el estado', (error as Error).message, 'error') } finally { saving.value = false } }
async function prepareTransfer(item: Enrollment) { selected.value = item; try { transferRooms.value = (await enrollments.transferOptions(item.id)).data; Object.assign(transferForm, { classroom_id: null, reason: '' }); transferOpen.value = true } catch (error) { show('No se pudieron cargar destinos', (error as Error).message, 'error') } }
async function transfer() { if (!selected.value || !transferForm.classroom_id) return; saving.value = true; try { await enrollments.transfer(selected.value.id, transferForm.classroom_id, transferForm.reason); transferOpen.value = false; await load(); show('Traslado realizado', 'Se conservó el historial de secciones.') } catch (error) { show('No se pudo trasladar', (error as Error).message, 'error') } finally { saving.value = false } }
async function openPromotion(){promotionOpen.value=true;promotionForm.source_id=null;promotionForm.target_id=null;promotionLoading.value=true;try{promotion.value=(await enrollments.promotionPreview()).data}catch(error){promotionOpen.value=false;show('No se pudo preparar la promoción',(error as Error).message,'error')}finally{promotionLoading.value=false}}
async function previewPromotion(){if(!promotionForm.source_id)return;promotionLoading.value=true;try{promotion.value=(await enrollments.promotionPreview(promotionForm.source_id,promotionForm.target_id||undefined)).data;if(promotionForm.target_id&&!promotion.value.compatible_targets.some(room=>room.id===promotionForm.target_id))promotionForm.target_id=null}catch(error){show('No se pudo actualizar la vista previa',(error as Error).message,'error')}finally{promotionLoading.value=false}}
async function promote(){if(!promotionForm.source_id||!promotionForm.target_id)return;saving.value=true;try{await enrollments.promote(promotionForm.source_id,promotionForm.target_id,promotionForm.enrolled_on);promotionOpen.value=false;await load();show('Renovación completada','Las matrículas se crearon en la sección de destino.')}catch(error){show('No se pudo renovar',(error as Error).message,'error')}finally{saving.value=false}}
</script>

<template>
  <div>
    <AppPageHeader title="Matrículas" description="Consulta las matrículas vigentes, provisionales y anuladas.">
      <button class="button button--secondary" @click="exportCsv"><Download :size="18" /> Exportar</button>
      <button v-if="can('enrollments.promote')" class="button button--secondary" @click="openPromotion"><GraduationCap :size="18" /> Promoción masiva</button>
      <button class="button" @click="prepareCreate"><Plus :size="18" /> Nueva matrícula</button>
    </AppPageHeader>
    <div class="toolbar">
      <div class="toolbar-group">
        <div class="search-box"><Search :size="18" /><input v-model="query" placeholder="Buscar estudiante"></div>
        <select v-model="status" class="select"><option value="">Todos los estados</option><option value="active">Activas</option><option value="cancelled">Anuladas</option></select>
      </div>
      <span class="secondary">{{ meta?.total || 0 }} matrículas</span>
    </div>
    <section class="card">
      <div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div>
      <div v-else-if="rows.length" class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Estudiante</th><th>Código</th><th>Año / sección</th><th>Fecha</th><th>Expediente</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody><tr v-for="item in rows" :key="item.id">
            <td><div class="table-person"><div class="avatar">{{ item.student?.first_name.charAt(0) }}</div><div><strong>{{ item.student?.full_name }}</strong><span>{{ item.student?.document }}</span></div></div></td>
            <td>{{ item.code }}</td>
            <td><strong>{{ item.classroom?.label }}</strong><span class="secondary">Año {{ item.academic_year?.name }}</span></td>
            <td>{{ date(item.enrolled_on) }}</td>
            <td><span class="badge" :class="item.admission_status === 'complete' ? 'badge--success' : 'badge--warning'">{{ item.admission_status === 'complete' ? 'Completo' : 'Provisional' }}</span></td>
            <td><span class="badge" :class="item.status === 'active' ? 'badge--success' : 'badge--danger'">{{ item.status === 'active' ? 'Activa' : 'Anulada' }}</span></td>
            <td><div class="table-actions"><button class="icon-button" title="Constancia de matrícula" @click="downloadPdf(item, 'certificate')"><FileText :size="17" /></button><button class="icon-button" title="Libreta de notas" @click="downloadPdf(item, 'report')"><BookOpenCheck :size="17" /></button><button v-if="item.status==='active'" class="icon-button" title="Trasladar" @click="prepareTransfer(item)"><ArrowRightLeft :size="17" /></button><button class="icon-button" :title="item.status==='active'?'Anular':'Reactivar'" @click="changeStatus(item)"><Power :size="17" /></button></div></td>
          </tr></tbody>
        </table>
      </div>
      <AppEmptyState v-else title="Sin matrículas" text="No hay registros que coincidan con los filtros." />
      <AppPagination :meta="meta" @change="changePage" />
    </section>
    <AppModal :open="createOpen" title="Nueva matrícula" description="Selecciona estudiante, sección y fecha efectiva." @close="createOpen=false"><form @submit.prevent="createEnrollment"><div class="form-grid"><div class="field field--full"><label>Estudiante</label><select v-model.number="form.student_id" required><option :value="null" disabled>Selecciona</option><option v-for="student in students" :key="student.id" :value="student.id">{{student.full_name}} · {{student.document}}</option></select></div><div class="field field--full"><label>Sección</label><select v-model.number="form.classroom_id" required><option :value="null" disabled>Selecciona</option><option v-for="room in classrooms" :key="room.id" :value="room.id" :disabled="(room.occupied||0)>=room.capacity">{{room.academic_year?.name}} · {{room.label}} · {{room.occupied||0}}/{{room.capacity}}</option></select></div><div class="field"><label>Fecha</label><input v-model="form.enrolled_on" type="date" required></div><div class="field"><label>Observaciones</label><input v-model.trim="form.notes"></div></div><div class="form-actions"><button type="button" class="button button--secondary" @click="createOpen=false">Cancelar</button><button class="button" :disabled="saving">Matricular</button></div></form></AppModal>
    <AppModal :open="transferOpen" :title="`Trasladar ${selected?.student?.full_name||''}`" description="Sólo se muestran secciones compatibles del mismo año, nivel y grado." @close="transferOpen=false"><form @submit.prevent="transfer"><div class="form-grid"><div class="field field--full"><label>Sección destino</label><select v-model.number="transferForm.classroom_id" required><option :value="null" disabled>Selecciona</option><option v-for="room in transferRooms" :key="room.id" :value="room.id" :disabled="(room.occupied||0)>=room.capacity">{{room.label}} · {{room.occupied||0}}/{{room.capacity}}</option></select></div><div class="field field--full"><label>Motivo</label><textarea v-model.trim="transferForm.reason" required maxlength="500" /></div></div><div class="form-actions"><button type="button" class="button button--secondary" @click="transferOpen=false">Cancelar</button><button class="button" :disabled="saving">Confirmar traslado</button></div></form></AppModal>
    <AppModal :open="promotionOpen" title="Promoción y renovación masiva" description="Renueva una sección completa al grado siguiente, validando compatibilidad y vacantes." @close="promotionOpen=false"><form @submit.prevent="promote"><div class="form-grid"><div class="field field--full"><label>Sección de origen</label><select v-model.number="promotionForm.source_id" required :disabled="promotionLoading" @change="promotionForm.target_id=null;previewPromotion()"><option :value="null" disabled>Selecciona</option><option v-for="room in classrooms" :key="room.id" :value="room.id">{{room.academic_year?.name}} · {{room.label}}</option></select></div><div class="field field--full"><label>Sección destino compatible</label><select v-model.number="promotionForm.target_id" required :disabled="promotionLoading" @change="previewPromotion"><option :value="null" disabled>{{promotionLoading?'Calculando…':'Selecciona'}}</option><option v-for="room in promotion?.compatible_targets||[]" :key="room.id" :value="room.id" :disabled="(room.occupied||0)+(promotion?.students.length||0)>room.capacity">{{room.academic_year?.name}} · {{room.label}} · {{room.occupied||0}}/{{room.capacity}}</option></select></div><div class="field"><label>Fecha de matrícula</label><input v-model="promotionForm.enrolled_on" type="date" required></div><div class="field"><label>Estudiantes / vacantes</label><input disabled :value="`${promotion?.students.length||0} estudiantes · ${promotion?.available||0} vacantes`"></div></div><div class="form-actions"><button type="button" class="button button--secondary" @click="promotionOpen=false">Cancelar</button><button class="button" :disabled="saving||promotionLoading||!promotionForm.target_id||(promotion?.available||0)<(promotion?.students.length||0)">Renovar matrículas</button></div></form></AppModal>
  </div>
</template>
