<script setup lang="ts">
import { Plus, ShieldCheck, Trash2, Users } from '@lucide/vue'
import type { ApiValidationError } from '~/shared/api/contracts'
import { useAdministrationGateway } from '../../application/useAdministrationGateway'
import type { Permission, Role } from '../../domain/administration.types'

const gateway = useAdministrationGateway()
const { show } = useToast()
const { confirm: confirmAction } = useActionDialog()
const roles = ref<Role[]>([])
const permissions = ref<Permission[]>([])
const loading = ref(true)
const saving = ref(false)
const modalOpen = ref(false)
const editing = ref<Role | null>(null)
const form = reactive({ name: '', slug: '', permission_ids: [] as number[] })
const grouped = computed(() => Object.groupBy(permissions.value, permission => permission.group))

async function load() {
  loading.value = true
  try { const response = (await gateway.roles()).data; roles.value = response.roles; permissions.value = response.permissions }
  catch (error) { show('No pudimos cargar roles', (error as Error).message, 'error') }
  finally { loading.value = false }
}
onMounted(load)

function prepare(item?: Role) {
  editing.value = item || null
  Object.assign(form, item ? { name: item.name, slug: item.slug, permission_ids: item.permissions.map(permission => permission.id) } : { name: '', slug: '', permission_ids: [] })
  modalOpen.value = true
}
function toggle(id: number, checked: boolean) {
  form.permission_ids = checked ? [...new Set([...form.permission_ids, id])] : form.permission_ids.filter(value => value !== id)
}
async function save() {
  saving.value = true
  try {
    if (editing.value) await gateway.updateRole(editing.value.id, form)
    else await gateway.createRole(form)
    modalOpen.value = false
    await load()
    show(editing.value ? 'Rol actualizado' : 'Rol creado', 'La matriz de permisos quedó aplicada.')
  }
  catch (error) { show('Revisa el rol', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
async function remove(item: Role) {
  if (!await confirmAction({ title: `Eliminar ${item.name}`, text: 'El rol se eliminará únicamente si no está asignado a usuarios.', confirmLabel: 'Eliminar rol', tone: 'danger' })) return
  try { await gateway.deleteRole(item.id); await load(); show('Rol eliminado', 'El catálogo quedó actualizado.') }
  catch (error) { show('No se pudo eliminar', (error as Error).message, 'error') }
}
</script>

<template>
  <div>
    <AppPageHeader title="Roles y permisos" description="Define responsabilidades por módulo y asigna permisos sin modificar código.">
      <button class="button" @click="prepare()"><Plus :size="18" /> Nuevo rol</button>
    </AppPageHeader>
    <div v-if="loading" class="card card-body"><div class="skeleton" style="height:320px" /></div>
    <section v-else class="role-grid">
      <article v-for="role in roles" :key="role.id" class="card role-card">
        <header><div class="role-icon"><ShieldCheck :size="22" /></div><div><h3>{{ role.name }}</h3><span>{{ role.slug }}</span></div><span v-if="role.is_system" class="badge">Base</span></header>
        <div class="role-users"><Users :size="16" /> {{ role.users_count }} usuarios</div>
        <div class="permission-summary"><span v-for="group in [...new Set(role.permissions.map(item => item.group))]" :key="group" class="badge badge--info">{{ group }}</span></div>
        <footer><button class="button button--secondary button--small" @click="prepare(role)">Editar permisos</button><button v-if="!role.is_system" class="icon-button danger" title="Eliminar" @click="remove(role)"><Trash2 :size="17" /></button></footer>
      </article>
    </section>

    <AppModal :open="modalOpen" :title="editing ? 'Editar rol' : 'Nuevo rol'" description="Selecciona exactamente qué operaciones podrá realizar." @close="modalOpen = false">
      <form @submit.prevent="save"><div class="form-grid"><div class="field"><label>Nombre</label><input v-model.trim="form.name" required maxlength="80"></div><div class="field"><label>Identificador</label><input v-model.trim="form.slug" required maxlength="80" :disabled="!!editing?.is_system"></div></div>
        <div class="permissions"><section v-for="(items, group) in grouped" :key="group"><h3>{{ group }}</h3><label v-for="permission in items" :key="permission.id"><input type="checkbox" :checked="form.permission_ids.includes(permission.id)" @change="toggle(permission.id, ($event.target as HTMLInputElement).checked)"><span><strong>{{ permission.name }}</strong><small>{{ permission.key }}</small></span></label></section></div>
        <div class="form-actions"><button type="button" class="button button--secondary" @click="modalOpen = false">Cancelar</button><button class="button" :disabled="saving || !form.permission_ids.length">{{ saving ? 'Guardando…' : 'Guardar rol' }}</button></div>
      </form>
    </AppModal>
  </div>
</template>

<style scoped>
.role-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.role-card{display:grid;gap:16px;padding:18px}.role-card header{display:flex;align-items:center;gap:10px}.role-card header>div:nth-child(2){min-width:0;flex:1}.role-card h3{margin:0}.role-card header span{color:var(--muted);font-size:12px}.role-icon{display:grid;width:42px;height:42px;place-items:center;border-radius:12px;background:var(--primary-soft);color:var(--primary)}.role-users{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:13px}.permission-summary{display:flex;flex-wrap:wrap;gap:5px}.role-card footer{display:flex;justify-content:space-between;align-items:center;margin-top:auto}.danger{color:var(--danger)}.permissions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:20px}.permissions section{padding:13px;border:1px solid var(--line);border-radius:11px}.permissions h3{margin:0 0 10px;font-size:14px}.permissions label{display:flex;gap:8px;align-items:flex-start;padding:7px 0}.permissions input{min-height:auto;margin-top:3px}.permissions label span{display:grid;gap:2px}.permissions small{color:var(--muted)}@media(max-width:900px){.role-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:640px){.role-grid,.permissions{grid-template-columns:1fr}}
</style>
