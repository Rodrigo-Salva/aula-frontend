<script setup lang="ts">
import { Check, Download, FileText, MoreHorizontal, Plus, Search, Upload, UserRoundCheck, X } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import type { Student } from '../../domain/student.types'
import { useStudents } from '../../application/useStudents'

const { show } = useToast()
const { prompt: requestReason } = useActionDialog()
const state = useStudents()
const { students, documents, meta, loading, saving, query, activeFilter, page, editing, errors, form } = state
const { can, isAdmin } = useAuth()
const modalOpen = ref(false)
const documentsOpen = ref(false)
const selected = ref<Student | null>(null)
const documentKind = ref('dni')
const documentFile = ref<File | null>(null)
const importInput = ref<HTMLInputElement | null>(null)
let searchTimer: ReturnType<typeof setTimeout> | undefined

async function load() {
  try { await state.load() }
  catch (error) { show('No pudimos cargar estudiantes', (error as Error).message, 'error') }
}

// El buscador de la barra superior llega aquí con ?q=<documento>.
const route = useRoute()
watch(() => route.query.q, (value) => { if (typeof value === 'string') query.value = value }, { immediate: true })

watch([query, activeFilter], () => {
  clearTimeout(searchTimer)
  page.value = 1
  searchTimer = setTimeout(load, 300)
})
onMounted(load)

function openCreate() {
  state.prepareCreate()
  modalOpen.value = true
}

function openEdit(student: Student) {
  state.prepareEdit(student)
  modalOpen.value = true
}

async function save() {
  try {
    await state.save()
    show(editing.value ? 'Estudiante actualizado' : 'Estudiante registrado', 'Los cambios se guardaron correctamente.')
    modalOpen.value = false
  }
  catch (error) {
    const apiError = error as ApiValidationError
    show('Revisa los datos', apiError.message, 'error')
  }
}

function changePage(value: number) { page.value = value; load() }
async function openDocuments(student: Student) { selected.value = student; try { await state.loadDocuments(student.id); documentsOpen.value = true } catch (error) { show('No pudimos cargar documentos', (error as Error).message, 'error') } }
function setDocumentFile(event: Event) { documentFile.value = (event.target as HTMLInputElement).files?.[0] || null }
async function uploadDocument() { if (!selected.value || !documentFile.value) return; try { await state.uploadDocument(selected.value.id, documentKind.value, documentFile.value); documentFile.value = null; show('Documento cargado', 'Quedó pendiente de revisión.') } catch (error) { show('No se pudo cargar', (error as Error).message, 'error') } }
async function review(id: number, status: 'approved' | 'rejected') { if (!selected.value) return; const note = status === 'rejected' ? await requestReason({title:'Rechazar documento',text:'La familia podrá ver esta observación para corregir el expediente.',confirmLabel:'Rechazar documento',tone:'danger',input:{label:'Observación del rechazo',placeholder:'Indica qué debe corregirse',required:true,multiline:true}}) : undefined; if (status === 'rejected' && !note) return; try { await state.reviewDocument(selected.value.id, id, status, note || undefined); show(status === 'approved' ? 'Documento aprobado' : 'Documento rechazado', 'El expediente fue actualizado.') } catch (error) { show('No se pudo revisar', (error as Error).message, 'error') } }
async function importCsv(event: Event) { const input=event.target as HTMLInputElement;const file=input.files?.[0];if(!file)return;try{await state.importCsv(file);show('Importación completada','Los estudiantes del CSV fueron registrados.')}catch(error){show('No se pudo importar',(error as Error).message,'error')}finally{input.value=''} }
async function downloadTemplate(){try{await state.importTemplate();show('Plantilla descargada','Ya puedes completar el archivo CSV.')}catch(error){show('No se pudo descargar la plantilla',(error as Error).message,'error')}}
async function downloadDocument(document: Parameters<typeof state.downloadDocument>[0]){try{await state.downloadDocument(document);show('Documento descargado',document.original_name)}catch(error){show('No se pudo descargar',(error as Error).message,'error')}}
</script>

<template>
  <div>
    <AppPageHeader title="Estudiantes" description="Expedientes, datos familiares y estado de cada estudiante.">
      <template v-if="isAdmin"><input ref="importInput" hidden type="file" accept=".csv,text/csv" @change="importCsv"><button class="button button--secondary" @click="downloadTemplate"><Download :size="18" /> Plantilla CSV</button><button class="button button--secondary" @click="importInput?.click()"><Upload :size="18" /> Importar CSV</button></template>
      <button class="button" @click="openCreate"><Plus :size="18" /> Nuevo estudiante</button>
    </AppPageHeader>

    <div class="toolbar">
      <div class="toolbar-group">
        <div class="search-box"><Search :size="18" /><input v-model="query" placeholder="Buscar por nombre o documento"></div>
        <select v-model="activeFilter" class="select" aria-label="Filtrar estado">
          <option value="">Todos los estados</option><option value="1">Activos</option><option value="0">Inactivos</option>
        </select>
      </div>
      <span class="secondary">{{ meta?.total || 0 }} estudiantes</span>
    </div>

    <section class="card">
      <div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div>
      <div v-else-if="students.length" class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Estudiante</th><th>Documento</th><th>Apoderado</th><th>Contacto</th><th>Estado</th><th aria-label="Acciones" /></tr></thead>
          <tbody>
            <tr v-for="student in students" :key="student.id">
              <td><div class="table-person"><div class="avatar">{{ student.first_name.charAt(0) }}</div><div><strong>{{ student.full_name }}</strong><span>{{ student.birth_date }}</span></div></div></td>
              <td>{{ student.document }}</td>
              <td>{{ student.guardian_name }}</td>
              <td><span>{{ student.guardian_phone }}</span><span class="secondary">{{ student.guardian_email || 'Sin correo' }}</span></td>
              <td><span class="badge" :class="student.active ? 'badge--success' : 'badge--danger'">{{ student.active ? 'Activo' : 'Inactivo' }}</span></td>
              <td><div class="table-actions"><button class="icon-button" aria-label="Documentos del estudiante" @click="openDocuments(student)"><FileText :size="18" /></button><button class="icon-button" aria-label="Editar estudiante" @click="openEdit(student)"><MoreHorizontal :size="18" /></button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <AppEmptyState v-else title="No hay estudiantes" text="Registra el primer estudiante o cambia los filtros de búsqueda." />
      <AppPagination :meta="meta" @change="changePage" />
    </section>

    <AppModal :open="modalOpen" :title="editing ? 'Editar estudiante' : 'Nuevo estudiante'" description="Completa la ficha personal y familiar." @close="modalOpen = false">
      <form @submit.prevent="save">
        <div class="form-grid">
          <div class="field"><label>Documento</label><input v-model.trim="form.document" required maxlength="20"><span v-if="errors.document" class="field-error">{{ errors.document[0] }}</span></div>
          <div class="field"><label>Fecha de nacimiento</label><input v-model="form.birth_date" type="date" required><span v-if="errors.birth_date" class="field-error">{{ errors.birth_date[0] }}</span></div>
          <div class="field"><label>Nombres</label><input v-model.trim="form.first_name" required><span v-if="errors.first_name" class="field-error">{{ errors.first_name[0] }}</span></div>
          <div class="field"><label>Apellidos</label><input v-model.trim="form.last_name" required><span v-if="errors.last_name" class="field-error">{{ errors.last_name[0] }}</span></div>
          <div class="field field--full"><label>Nombre del apoderado</label><input v-model.trim="form.guardian_name" required><span v-if="errors.guardian_name" class="field-error">{{ errors.guardian_name[0] }}</span></div>
          <div class="field"><label>Teléfono del apoderado</label><input v-model.trim="form.guardian_phone" required><span v-if="errors.guardian_phone" class="field-error">{{ errors.guardian_phone[0] }}</span></div>
          <div class="field"><label>Correo del apoderado</label><input v-model.trim="form.guardian_email" type="email"><span v-if="errors.guardian_email" class="field-error">{{ errors.guardian_email[0] }}</span></div>
          <div class="field field--full"><label>Dirección</label><input v-model.trim="form.address"></div>
          <label class="check-row field--full"><input v-model="form.active" type="checkbox"><UserRoundCheck :size="18" /><span>Estudiante activo</span></label>
        </div>
        <div class="form-actions"><button type="button" class="button button--secondary" @click="modalOpen = false">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar estudiante' }}</button></div>
      </form>
    </AppModal>
    <AppModal :open="documentsOpen" :title="`Documentos · ${selected?.full_name || ''}`" description="Expediente privado, descarga y revisión." @close="documentsOpen = false"><div class="document-list"><article v-for="document in documents" :key="document.id"><FileText :size="19" /><div><strong>{{document.kind}} · {{document.original_name}}</strong><span>{{document.status}}<template v-if="document.review_note"> · {{document.review_note}}</template></span></div><div class="table-actions"><button class="icon-button" title="Descargar" @click="downloadDocument(document)"><Download :size="16" /></button><template v-if="can('documents.review')&&document.status==='pending'"><button class="icon-button success" title="Aprobar" @click="review(document.id,'approved')"><Check :size="16" /></button><button class="icon-button danger" title="Rechazar" @click="review(document.id,'rejected')"><X :size="16" /></button></template></div></article><p v-if="!documents.length" class="secondary">No hay documentos cargados.</p></div><form class="upload-row" @submit.prevent="uploadDocument"><select v-model="documentKind"><option value="dni">DNI</option><option value="birth_certificate">Partida de nacimiento</option><option value="report_card">Libreta</option><option value="other">Otro</option></select><input type="file" accept=".pdf,.jpg,.jpeg,.png" required @change="setDocumentFile"><button class="button button--small" :disabled="!documentFile"><Upload :size="16" /> Cargar</button></form></AppModal>
  </div>
</template>

<style scoped>
.check-row { display: flex; align-items: center; gap: 9px; padding: 11px 12px; border: 1px solid var(--line); border-radius: 10px; cursor: pointer; }
.check-row input { min-height: auto; accent-color: var(--primary); }
.document-list{display:grid;gap:8px}.document-list article{display:flex;align-items:center;gap:10px;padding:11px;border-radius:9px;background:var(--surface-soft)}.document-list article>div:nth-child(2){display:grid;flex:1;gap:3px}.document-list span{color:var(--muted);font-size:12px}.upload-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}.upload-row input{flex:1}.success{color:var(--primary)}.danger{color:var(--danger)}
</style>
