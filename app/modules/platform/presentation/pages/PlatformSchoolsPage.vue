<script setup lang="ts">
import { Building2, CheckCircle2, Plus, Power, Users } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import { usePlatformSession } from '../../application/usePlatformSession'
import type { PlatformSchool, PlatformSchoolPayload } from '../../domain/platform.types'

const { repository } = usePlatformSession()
const { show } = useToast()
const { confirm: confirmAction } = useActionDialog()
const schools = ref<PlatformSchool[]>([])
const loading = ref(true)
const saving = ref(false)
const modalOpen = ref(false)
const editing = ref<PlatformSchool | null>(null)
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const form = reactive<PlatformSchoolPayload>({ name: '', slug: '', timezone: 'America/Lima', accent: '#176b52', admin_name: '', admin_email: '', admin_password: '' })

async function load() {
  loading.value = true
  try { const data = (await repository.schools(page.value)).data; schools.value = data.data; lastPage.value = data.last_page; total.value = data.total }
  catch (error) { show('No pudimos cargar colegios', (error as Error).message, 'error') }
  finally { loading.value = false }
}
onMounted(load)
function prepare(item?: PlatformSchool) {
  editing.value = item || null
  Object.assign(form, item ? { name: item.name, slug: item.slug, timezone: item.timezone, accent: item.accent, admin_name: '', admin_email: '', admin_password: '' } : { name: '', slug: '', timezone: 'America/Lima', accent: '#176b52', admin_name: '', admin_email: '', admin_password: '' })
  modalOpen.value = true
}
async function save() {
  saving.value = true
  try {
    if (editing.value) await repository.updateSchool(editing.value.id, { name: form.name, slug: form.slug, timezone: form.timezone, accent: form.accent })
    else await repository.createSchool(form)
    modalOpen.value = false; await load(); show(editing.value ? 'Colegio actualizado' : 'Colegio provisionado', 'La operación central finalizó correctamente.')
  }
  catch (error) { show('Revisa los datos', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
async function toggle(item: PlatformSchool) {
  const next = item.status === 'active' ? 'suspended' : 'active'
  if (next === 'suspended' && !await confirmAction({ title: `Suspender ${item.name}`, text: 'Se revocarán sus sesiones y ningún usuario del colegio podrá ingresar hasta que sea reactivado.', confirmLabel: 'Suspender colegio', tone: 'danger' })) return
  try { await repository.status(item.id, next); await load(); show(next === 'active' ? 'Colegio reactivado' : 'Colegio suspendido', 'El estado se actualizó inmediatamente.') }
  catch (error) { show('No se pudo cambiar el estado', (error as Error).message, 'error') }
}
</script>

<template><div><AppPageHeader title="Colegios" description="Provisionamiento, límites y control de acceso de cada institución."><button class="button" @click="prepare()"><Plus :size="18" /> Nuevo colegio</button></AppPageHeader><div class="platform-stats"><article><Building2 :size="22" /><div><strong>{{ total }}</strong><span>Instituciones</span></div></article><article><CheckCircle2 :size="22" /><div><strong>{{ schools.filter(item => item.status === 'active').length }}</strong><span>Activas en esta página</span></div></article></div>
  <section class="card"><div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div><div v-else-if="schools.length" class="table-wrap"><table class="data-table"><thead><tr><th>Institución</th><th>Subdominio</th><th>Zona horaria</th><th>Usuarios</th><th>Estado</th><th /></tr></thead><tbody><tr v-for="school in schools" :key="school.id"><td><div class="table-person"><div class="school-mark" :style="{background:school.accent}"><Building2 :size="17" /></div><div><strong>{{ school.name }}</strong><span>#{{ school.id }}</span></div></div></td><td><code>{{ school.slug }}</code></td><td>{{ school.timezone }}</td><td><span class="users-count"><Users :size="15" /> {{ school.users_count }}</span></td><td><span class="badge" :class="school.status === 'active' ? 'badge--success' : 'badge--danger'">{{ school.status === 'active' ? 'Activo' : 'Suspendido' }}</span></td><td><div class="table-actions"><button class="button button--secondary button--small" @click="prepare(school)">Editar</button><button class="icon-button" :class="school.status === 'active' ? 'danger' : 'success'" :title="school.status === 'active' ? 'Suspender' : 'Reactivar'" @click="toggle(school)"><Power :size="17" /></button></div></td></tr></tbody></table></div><AppEmptyState v-else title="No hay colegios" text="Provisiona la primera institución para comenzar." /></section><div v-if="lastPage > 1" class="simple-pagination"><button class="button button--secondary button--small" :disabled="page <= 1" @click="page--;load()">Anterior</button><span>Página {{ page }} de {{ lastPage }}</span><button class="button button--secondary button--small" :disabled="page >= lastPage" @click="page++;load()">Siguiente</button></div>
  <AppModal :open="modalOpen" :title="editing ? 'Editar colegio' : 'Provisionar colegio'" description="Crea el tenant, configuración, roles base y administrador inicial." @close="modalOpen = false"><form @submit.prevent="save"><div class="form-grid"><div class="field"><label>Nombre</label><input v-model.trim="form.name" required></div><div class="field"><label>Slug / subdominio</label><input v-model.trim="form.slug" required pattern="[A-Za-z0-9_-]+"></div><div class="field"><label>Zona horaria</label><input v-model.trim="form.timezone" required></div><div class="field"><label>Color institucional</label><input v-model="form.accent" type="color" required></div><template v-if="!editing"><div class="field"><label>Administrador inicial</label><input v-model.trim="form.admin_name" required></div><div class="field"><label>Correo administrador</label><input v-model.trim="form.admin_email" type="email" required></div><div class="field field--full"><label>Contraseña inicial</label><input v-model="form.admin_password" type="password" minlength="10" required><span class="field-hint">Mínimo 10 caracteres, con letras y números.</span></div></template></div><div class="form-actions"><button type="button" class="button button--secondary" @click="modalOpen = false">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Procesando…' : editing ? 'Guardar cambios' : 'Provisionar colegio' }}</button></div></form></AppModal>
</div></template>

<style scoped>
.platform-stats{display:flex;gap:12px;margin-bottom:18px}.platform-stats article{display:flex;align-items:center;gap:10px;min-width:190px;padding:15px;border:1px solid var(--line);border-radius:13px;background:#fff;color:var(--primary)}.platform-stats article div{display:grid}.platform-stats strong{font-size:21px;color:var(--ink)}.platform-stats span{color:var(--muted);font-size:12px}.school-mark{display:grid;width:36px;height:36px;place-items:center;border-radius:10px;color:#fff}.users-count{display:flex;align-items:center;gap:5px}.danger{color:var(--danger)}.success{color:var(--primary)}.simple-pagination{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:16px;color:var(--muted);font-size:13px}@media(max-width:600px){.platform-stats{display:grid}.platform-stats article{min-width:0}}
</style>
