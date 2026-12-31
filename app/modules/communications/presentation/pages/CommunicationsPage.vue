<script setup lang="ts">
import { Bell, CheckCheck, Clock3, Mail, Plus, Send } from '@lucide/vue'
import type { Classroom } from '~/modules/academic/domain/academic.types'
import type { ApiList, ApiValidationError } from '~/shared/api/contracts'
import { formatDate } from '~/shared/utils/format'
import { useCommunicationsGateway } from '../../application/useCommunicationsGateway'
import { useUnreadAnnouncements } from '../../application/useUnreadAnnouncements'
import type { Announcement, AnnouncementPayload } from '../../domain/communication.types'

const gateway = useCommunicationsGateway()
const { can } = useAuth()
const { show } = useToast()
const announcements = ref<Announcement[]>([])
const classrooms = ref<Classroom[]>([])
const meta = ref<ApiList<Announcement>['meta']>()
const loading = ref(true)
const saving = ref(false)
const page = ref(1)
const status = ref('')
const selected = ref<Announcement | null>(null)
const editing = ref<Announcement | null>(null)
const composeOpen = ref(false)
const detailOpen = ref(false)
const form = reactive<AnnouncementPayload>({ title: '', body: '', audience: 'all', classroom_id: null, channels: ['in_app'], scheduled_for: '', expires_at: '' })
const audienceLabels = { all: 'Toda la comunidad', staff: 'Personal administrativo', teachers: 'Docentes', families: 'Familias', classroom: 'Una sección' }

async function load() {
  loading.value = true
  try { const response = await gateway.list({ page: page.value, per_page: 12, status: status.value || undefined }); announcements.value = response.data; meta.value = response.meta }
  catch (error) { show('No pudimos cargar comunicados', (error as Error).message, 'error') }
  finally { loading.value = false }
}
onMounted(async () => {
  await load()
  if (can('communications.manage')) {
    try { classrooms.value = (await gateway.classrooms()).data }
    catch (error) { show('No pudimos cargar secciones', (error as Error).message, 'error') }
  }
})
watch(status, () => { page.value = 1; load() })

function prepare(item?: Announcement) {
  editing.value = item || null
  Object.assign(form, item ? {
    title: item.title, body: item.body, audience: item.audience, classroom_id: item.classroom_id || null,
    channels: [...item.channels], scheduled_for: item.scheduled_for?.slice(0, 16) || '', expires_at: item.expires_at?.slice(0, 16) || '',
  } : { title: '', body: '', audience: 'all', classroom_id: null, channels: ['in_app'], scheduled_for: '', expires_at: '' })
  composeOpen.value = true
}
async function save() {
  saving.value = true
  try {
    if (editing.value) await gateway.update(editing.value.id, form)
    else await gateway.create(form)
    composeOpen.value = false
    await load()
    show(editing.value ? 'Comunicado actualizado' : 'Comunicado guardado', form.scheduled_for ? 'Quedó programado para su publicación.' : 'Puedes publicarlo cuando esté listo.')
  }
  catch (error) { show('Revisa el comunicado', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
async function publish(item: Announcement) {
  saving.value = true
  try { await gateway.publish(item.id); await load(); show('Comunicado publicado', 'Las entregas fueron generadas para la audiencia.') }
  catch (error) { show('No se pudo publicar', (error as Error).message, 'error') }
  finally { saving.value = false }
}
const route = useRoute()
const { refresh: refreshUnread } = useUnreadAnnouncements()
// La campana enlaza con ?item=<id> para abrir ese comunicado.
watch([() => route.query.item, announcements], ([id]) => {
  const found = announcements.value.find(entry => entry.id === Number(id))
  if (found) openAnnouncement(found)
})
async function openAnnouncement(item: Announcement) {
  selected.value = item
  detailOpen.value = true
  if (item.status === 'published' && !item.read) {
    try { await gateway.markRead(item.id); item.read = true; await refreshUnread() }
    catch (error) { show('No se pudo confirmar la lectura', (error as Error).message, 'error') }
  }
}
function toggleChannel(channel: 'in_app' | 'email', checked: boolean) {
  form.channels = checked ? [...new Set([...form.channels, channel])] : form.channels.filter(item => item !== channel)
}
function changePage(value: number) { page.value = value; load() }
</script>

<template>
  <div>
    <AppPageHeader title="Comunicados" description="Información institucional segmentada y confirmación de lectura.">
      <button v-if="can('communications.manage')" class="button" @click="prepare()"><Plus :size="18" /> Nuevo comunicado</button>
    </AppPageHeader>
    <div class="toolbar"><div class="toolbar-group"><select v-if="can('communications.manage')" v-model="status" class="select"><option value="">Todos los estados</option><option value="draft">Borradores</option><option value="scheduled">Programados</option><option value="published">Publicados</option></select></div><span class="secondary">{{ meta?.total || 0 }} comunicados</span></div>
    <div v-if="loading" class="card card-body"><div class="skeleton" style="height:320px" /></div>
    <section v-else-if="announcements.length" class="announcement-grid">
      <article v-for="item in announcements" :key="item.id" class="announcement-card" :class="{ unread: item.status === 'published' && !item.read }" @click="openAnnouncement(item)">
        <div class="announcement-icon"><Bell :size="20" /></div><div class="announcement-copy"><div class="announcement-meta"><span>{{ audienceLabels[item.audience] }}</span><span>{{ formatDate(item.published_at || item.created_at) }}</span></div><h3>{{ item.title }}</h3><p>{{ item.body }}</p><div class="announcement-footer"><span class="badge" :class="item.status === 'published' ? 'badge--success' : ''"><Clock3 v-if="item.status === 'scheduled'" :size="13" /> {{ item.status }}</span><span v-if="item.read" class="read"><CheckCheck :size="15" /> Leído</span><span v-if="can('communications.manage')" class="secondary">{{ item.reads_count || 0 }}/{{ item.deliveries_count || 0 }} lecturas</span></div></div>
        <div v-if="can('communications.manage') && item.status !== 'published'" class="card-actions"><button class="button button--secondary button--small" @click.stop="prepare(item)">Editar</button><button class="button button--small" :disabled="saving" @click.stop="publish(item)"><Send :size="15" /> Publicar</button></div>
      </article>
    </section>
    <AppEmptyState v-else title="No hay comunicados" text="Cuando haya nueva información institucional aparecerá aquí." />
    <AppPagination :meta="meta" @change="changePage" />

    <AppModal :open="composeOpen" :title="editing ? 'Editar comunicado' : 'Nuevo comunicado'" description="Redacta el mensaje, define la audiencia y el momento de publicación." @close="composeOpen = false">
      <form @submit.prevent="save"><div class="form-grid">
        <div class="field field--full"><label>Título</label><input v-model.trim="form.title" required maxlength="180"></div>
        <div class="field field--full"><label>Mensaje</label><textarea v-model.trim="form.body" rows="7" required maxlength="10000" /></div>
        <div class="field"><label>Audiencia</label><select v-model="form.audience"><option v-for="(label, value) in audienceLabels" :key="value" :value="value">{{ label }}</option></select></div>
        <div v-if="form.audience === 'classroom'" class="field"><label>Sección</label><select v-model.number="form.classroom_id" required><option :value="null" disabled>Selecciona</option><option v-for="room in classrooms" :key="room.id" :value="room.id">{{ room.academic_year?.name }} · {{ room.label }}</option></select></div>
        <div class="field"><label>Programar publicación</label><input v-model="form.scheduled_for" type="datetime-local"><span class="field-hint">Vacío para guardar como borrador.</span></div>
        <div class="field"><label>Vigente hasta</label><input v-model="form.expires_at" type="datetime-local"></div>
        <div class="field field--full"><label>Canales</label><div class="channel-row"><label><input type="checkbox" :checked="form.channels.includes('in_app')" @change="toggleChannel('in_app', ($event.target as HTMLInputElement).checked)"><Bell :size="17" /> Dentro de Aula</label><label><input type="checkbox" :checked="form.channels.includes('email')" @change="toggleChannel('email', ($event.target as HTMLInputElement).checked)"><Mail :size="17" /> Correo electrónico</label></div></div>
      </div><div class="form-actions"><button type="button" class="button button--secondary" @click="composeOpen = false">Cancelar</button><button class="button" :disabled="saving || !form.channels.length">{{ saving ? 'Guardando…' : 'Guardar comunicado' }}</button></div></form>
    </AppModal>

    <AppModal :open="detailOpen" :title="selected?.title || 'Comunicado'" :description="selected ? audienceLabels[selected.audience] : ''" @close="detailOpen = false"><article v-if="selected" class="message-detail"><p>{{ selected.body }}</p><div><span>Publicado: {{ formatDate(selected.published_at || selected.created_at) }}</span><span v-if="selected.expires_at">Vigente hasta: {{ formatDate(selected.expires_at) }}</span></div></article></AppModal>
  </div>
</template>

<style scoped>
.announcement-grid{display:grid;gap:12px}.announcement-card{display:grid;grid-template-columns:auto 1fr auto;gap:14px;padding:18px;border:1px solid var(--line);border-radius:var(--radius);background:var(--surface);cursor:pointer}.announcement-card.unread{border-left:4px solid var(--primary)}.announcement-icon{display:grid;width:42px;height:42px;place-items:center;border-radius:12px;background:var(--primary-soft);color:var(--primary)}.announcement-copy{min-width:0}.announcement-meta,.announcement-footer{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;color:var(--muted);font-size:12px}.announcement-copy h3{margin:7px 0 5px}.announcement-copy p{display:-webkit-box;overflow:hidden;margin:0 0 12px;color:var(--muted);-webkit-line-clamp:2;-webkit-box-orient:vertical}.announcement-footer{justify-content:flex-start;align-items:center}.read{display:flex;align-items:center;gap:4px;color:var(--primary)}.card-actions{display:flex;align-items:center;gap:6px}.channel-row{display:flex;flex-wrap:wrap;gap:10px}.channel-row label{display:flex;align-items:center;gap:7px;padding:10px 12px;border:1px solid var(--line);border-radius:9px}.channel-row input{min-height:auto}.message-detail p{white-space:pre-wrap;line-height:1.7}.message-detail div{display:grid;gap:4px;color:var(--muted);font-size:12px}@media(max-width:700px){.announcement-card{grid-template-columns:auto 1fr}.card-actions{grid-column:1/-1}.announcement-meta{display:grid}.card-actions .button{flex:1}}
</style>
