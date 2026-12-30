<script setup lang="ts">
import { Download, FileText, Upload } from '@lucide/vue'
import type { StudentDocument } from '~/modules/students/domain/student.types'
import { downloadBlob } from '~/shared/utils/download'
import { useFamilyGateway } from '../../application/useFamilyGateway'

const props = defineProps<{ studentId: number }>()
const family = useFamilyGateway()
const { show } = useToast()
const { date } = useFormat()
const documents = ref<StudentDocument[]>([])
const loading = ref(true)
const uploading = ref(false)
const kind = ref('dni')
const file = ref<File | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const kinds: Record<string, string> = { dni: 'DNI / documento de identidad', birth: 'Partida de nacimiento', certificate: 'Certificado de estudios', photo: 'Fotografía' }
const statuses = {
  pending: { text: 'Por revisar', tone: 'badge--warning' },
  approved: { text: 'Aprobado', tone: 'badge--success' },
  rejected: { text: 'Observado', tone: 'badge--danger' },
}

async function load() {
  try { documents.value = (await family.documents(props.studentId)).data }
  catch (error) { show('No pudimos cargar los documentos', (error as Error).message, 'error') }
  finally { loading.value = false }
}
onMounted(load)

function pick(event: Event) { file.value = (event.target as HTMLInputElement).files?.[0] ?? null }

async function upload() {
  if (!file.value) return
  if (file.value.size > 5 * 1024 * 1024) return show('El archivo es muy grande', 'El máximo es 5 MB.', 'error')
  uploading.value = true
  try {
    await family.uploadDocument(props.studentId, kind.value, file.value)
    file.value = null
    if (fileInput.value) fileInput.value.value = ''
    await load()
    show('Documento enviado', 'El colegio lo revisará.')
  }
  catch (error) { show('No se pudo subir el documento', (error as Error).message, 'error') }
  finally { uploading.value = false }
}

async function download(item: StudentDocument) {
  try {
    downloadBlob(await family.downloadDocument(item.id), item.original_name)
    show('Documento descargado', item.original_name)
  }
  catch (error) { show('No se pudo descargar', (error as Error).message, 'error') }
}
</script>

<template>
  <div class="card-body">
    <div v-if="loading" class="skeleton" style="height:120px" />
    <ul v-else-if="documents.length" class="documents">
      <li v-for="item in documents" :key="item.id">
        <FileText :size="19" />
        <div>
          <strong>{{ kinds[item.kind] ?? item.kind }}</strong>
          <span>{{ item.original_name }} · {{ date(item.created_at) }}</span>
          <span v-if="item.review_note" class="note">Observación: {{ item.review_note }}</span>
        </div>
        <span class="badge" :class="statuses[item.status].tone">{{ statuses[item.status].text }}</span>
        <button class="icon-button" :aria-label="`Descargar ${item.original_name}`" @click="download(item)"><Download :size="17" /></button>
      </li>
    </ul>
    <p v-else class="secondary">Todavía no hay documentos en el expediente.</p>

    <form class="upload" @submit.prevent="upload">
      <div class="field"><label for="family-kind">Tipo de documento</label><select id="family-kind" v-model="kind" class="select"><option v-for="(label, key) in kinds" :key="key" :value="key">{{ label }}</option></select></div>
      <div class="field"><label for="family-file">Archivo</label><input id="family-file" ref="fileInput" type="file" accept=".pdf,.jpg,.jpeg,.png" required @change="pick"><span class="field-hint">PDF, JPG o PNG, hasta 5 MB.</span></div>
      <button class="button" :disabled="uploading || !file"><Upload :size="17" /> {{ uploading ? 'Subiendo…' : 'Subir documento' }}</button>
    </form>
  </div>
</template>

<style scoped>
.documents{display:grid;gap:8px;margin:0;padding:0;list-style:none}.documents li{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:11px;border-radius:9px;border:1px solid var(--line)}.documents li>div{display:grid;flex:1;min-width:180px;gap:3px;overflow-wrap:anywhere}.documents li>div span{color:var(--muted);font-size:12px}.documents li>div .note{color:var(--danger)}.upload{display:flex;flex-wrap:wrap;align-items:flex-end;gap:14px;margin-top:18px;padding-top:18px;border-top:1px solid var(--line)}.upload .field{flex:1 1 220px;min-width:0}.upload input,.upload select{width:100%;min-width:0}.upload>.button{flex:0 0 auto}
</style>
