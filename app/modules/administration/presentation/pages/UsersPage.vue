<script setup lang="ts">
import { Plus, Settings2, ShieldCheck } from '@lucide/vue'
import type { User } from '~/modules/authentication/domain/auth.types'
import type { ApiList, ApiValidationError } from '~/shared/api/contracts'
import { useAdministrationGateway } from '../../application/useAdministrationGateway'
import type { Role } from '../../domain/administration.types'

const gateway = useAdministrationGateway()
const { show } = useToast()
const { can, isAdmin } = useAuth()
const rows = ref<User[]>([])
const roles = ref<Role[]>([])
const teachers = ref<{ id: number, name: string, document: string, active: boolean }[]>([])
const students = ref<{ id: number, full_name: string, document: string }[]>([])
const meta = ref<ApiList<User>['meta']>()
const role = ref('')
const loading = ref(true)
const saving = ref(false)
const page = ref(1)
const accountOpen = ref(false)
const rolesOpen = ref(false)
const editing = ref<User | null>(null)
const selected = ref<User | null>(null)
const roleIds = ref<number[]>([])
const form = reactive({ name: '', email: '', role: 'secretaria', password: '', password_confirmation: '', active: true, teacher_id: null as number | null, student_ids: [] as number[] })

async function load() {
  loading.value = true
  try { const response = await gateway.users({ role: role.value || undefined, page: page.value, per_page: 25 }); rows.value = response.data; meta.value = response.meta }
  catch (error) { show('No pudimos cargar usuarios', (error as Error).message, 'error') }
  finally { loading.value = false }
}
onMounted(async () => {
  await load()
  // Cada catálogo depende de un permiso distinto: que falte uno no debe vaciar los demás.
  const [roleResponse, teacherResponse, studentResponse] = await Promise.allSettled([
    gateway.roles(),
    can('academic.manage') ? gateway.teachers() : Promise.resolve({ data: [] }),
    can('students.view') ? gateway.students() : Promise.resolve({ data: [] }),
  ])
  if (roleResponse.status === 'fulfilled') roles.value = roleResponse.value.data.roles
  if (teacherResponse.status === 'fulfilled') teachers.value = teacherResponse.value.data
  if (studentResponse.status === 'fulfilled') students.value = studentResponse.value.data
  if ([roleResponse, teacherResponse, studentResponse].some(result => result.status === 'rejected')) show('No pudimos cargar los catálogos de acceso', 'Vuelve a intentarlo.', 'error')
})
watch(role, () => { page.value = 1; load() })
function changePage(value: number) { page.value = value; load() }
const roleTone = (value: string) => value === 'admin' ? 'badge--danger' : value === 'secretaria' ? 'badge--info' : value === 'docente' ? 'badge--warning' : 'badge--success'

function prepareAccount(user?: User) {
  editing.value = user || null
  Object.assign(form, user ? { name: user.name, email: user.email, role: user.role, password: '', password_confirmation: '', active: user.active, teacher_id: user.teacher_id || null, student_ids: user.students?.map(item => item.id) || [] } : { name: '', email: '', role: 'secretaria', password: '', password_confirmation: '', active: true, teacher_id: null, student_ids: [] })
  accountOpen.value = true
}
async function saveAccount() {
  saving.value = true
  try {
    if (editing.value) await gateway.updateUser(editing.value.id, { name: form.name, email: form.email, role: form.role, active: form.active, teacher_id: form.teacher_id })
    else await gateway.createUser(form)
    accountOpen.value = false; await load(); show(editing.value ? 'Usuario actualizado' : 'Usuario creado', 'El acceso quedó configurado.')
  }
  catch (error) { show('Revisa la cuenta', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
function prepareRoles(user: User) { selected.value = user; roleIds.value = user.roles.map(item => item.id); rolesOpen.value = true }
function toggleRole(id: number, checked: boolean) { roleIds.value = checked ? [...new Set([...roleIds.value, id])] : roleIds.value.filter(value => value !== id) }
async function assignRoles() {
  if (!selected.value) return
  saving.value = true
  try { await gateway.assignRoles(selected.value.id, roleIds.value); rolesOpen.value = false; await load(); show('Roles asignados', 'Los nuevos permisos ya están vigentes.') }
  catch (error) { show('No se pudieron asignar', (error as ApiValidationError).message, 'error') }
  finally { saving.value = false }
}
</script>

<template>
  <div>
    <AppPageHeader title="Usuarios" description="Cuentas, roles dinámicos y estado de acceso a la plataforma."><NuxtLink v-if="isAdmin" to="/roles" class="button button--secondary"><Settings2 :size="18" /> Gestionar roles</NuxtLink><button v-if="can('users.manage')" class="button" @click="prepareAccount()"><Plus :size="18" /> Nuevo usuario</button></AppPageHeader>
    <div class="toolbar"><div class="toolbar-group"><select v-model="role" class="select"><option value="">Todos los perfiles base</option><option value="admin">Administración</option><option value="secretaria">Secretaría</option><option value="docente">Docentes</option><option value="apoderado">Apoderados</option></select></div><span class="secondary">{{ meta?.total || 0 }} usuarios</span></div>
    <section class="card"><div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div><div v-else-if="rows.length" class="table-wrap"><table class="data-table"><thead><tr><th>Usuario</th><th>Correo</th><th>Roles</th><th>Estado</th><th /></tr></thead><tbody>
      <tr v-for="account in rows" :key="account.id"><td><div class="table-person"><div class="avatar"><ShieldCheck :size="17" /></div><div><strong>{{ account.name }}</strong><span>#{{ account.id }}</span></div></div></td><td>{{ account.email }}</td><td><div class="role-badges"><span v-for="item in account.roles" :key="item.id" class="badge" :class="roleTone(item.slug)">{{ item.name }}</span></div></td><td><span class="badge" :class="account.active ? 'badge--success' : 'badge--danger'">{{ account.active ? 'Activo' : 'Desactivado' }}</span></td><td><div class="table-actions"><button v-if="can('users.manage')" class="button button--secondary button--small" @click="prepareAccount(account)">Editar</button><button v-if="isAdmin" class="button button--small" @click="prepareRoles(account)">Roles</button></div></td></tr>
    </tbody></table></div><AppEmptyState v-else title="No hay usuarios" /><AppPagination :meta="meta" @change="changePage" /></section>

    <AppModal :open="accountOpen" :title="editing ? 'Editar usuario' : 'Nuevo usuario'" description="Configura identidad y perfil operativo base." @close="accountOpen = false"><form @submit.prevent="saveAccount"><div class="form-grid"><div class="field"><label>Nombre</label><input v-model.trim="form.name" required></div><div class="field"><label>Correo</label><input v-model.trim="form.email" type="email" required></div><div class="field"><label>Perfil base</label><select v-model="form.role"><option value="admin">Administración</option><option value="secretaria">Secretaría</option><option value="docente">Docente</option><option value="apoderado">Apoderado</option></select></div><div v-if="form.role === 'docente'" class="field"><label>Docente</label><select v-model.number="form.teacher_id" required><option :value="null" disabled>Selecciona</option><option v-for="teacher in teachers" :key="teacher.id" :value="teacher.id">{{ teacher.name }} · {{ teacher.document }}</option></select></div><div v-if="!editing" class="field"><label>Contraseña</label><input v-model="form.password" type="password" minlength="10" required></div><div v-if="!editing" class="field"><label>Confirmar contraseña</label><input v-model="form.password_confirmation" type="password" minlength="10" required></div><div v-if="!editing && form.role === 'apoderado'" class="field field--full"><label>Estudiantes vinculados</label><select v-model="form.student_ids" multiple><option v-for="student in students" :key="student.id" :value="student.id">{{ student.full_name }} · {{ student.document }}</option></select></div><label v-if="editing" class="check-row field--full"><input v-model="form.active" type="checkbox"> Acceso activo</label></div><div class="form-actions"><button type="button" class="button button--secondary" @click="accountOpen = false">Cancelar</button><button class="button" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar usuario' }}</button></div></form></AppModal>

    <AppModal :open="rolesOpen" :title="`Roles de ${selected?.name || ''}`" description="Un usuario puede tener uno o varios roles combinados." @close="rolesOpen = false"><div class="role-options"><label v-for="item in roles" :key="item.id"><input type="checkbox" :checked="roleIds.includes(item.id)" @change="toggleRole(item.id, ($event.target as HTMLInputElement).checked)"><span><strong>{{ item.name }}</strong><small>{{ item.permissions.length }} permisos</small></span></label></div><div class="form-actions"><button class="button button--secondary" @click="rolesOpen = false">Cancelar</button><button class="button" :disabled="saving || !roleIds.length" @click="assignRoles">Asignar roles</button></div></AppModal>
  </div>
</template>

<style scoped>
.role-badges{display:flex;flex-wrap:wrap;gap:4px}.role-options{display:grid;grid-template-columns:repeat(2,1fr);gap:9px}.role-options label{display:flex;align-items:flex-start;gap:9px;padding:12px;border:1px solid var(--line);border-radius:10px}.role-options input,.check-row input{min-height:auto}.role-options span{display:grid;gap:2px}.role-options small{color:var(--muted)}.check-row{display:flex;align-items:center;gap:8px}@media(max-width:600px){.role-options{grid-template-columns:1fr}}
</style>
