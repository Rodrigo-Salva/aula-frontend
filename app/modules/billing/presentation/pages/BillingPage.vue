<script setup lang="ts">
import { BadgePercent, Ban, CircleDollarSign, Download, Eye, HandCoins, Plus, RotateCcw, Search, WalletCards } from '@lucide/vue'
import type { ApiList, ApiValidationError } from '~/shared/api/contracts'
import { todayLocal } from '~/shared/utils/date'
import { downloadBlob } from '~/shared/utils/download'
import type { BillingEnrollment, Charge, FinanceStatement } from '../../domain/billing.types'
import { useBillingGateway } from '../../application/useBillingGateway'

const billing = useBillingGateway()
const { show } = useToast()
const { prompt: requestReason } = useActionDialog()
const { can } = useAuth()
const { money, date } = useFormat()
const rows = ref<BillingEnrollment[]>([])
const meta = ref<ApiList<BillingEnrollment>['meta']>()
const loading = ref(true)
const busy = ref(false)
const query = ref('')
const page = ref(1)
const statement = ref<FinanceStatement | null>(null)
const detailOpen = ref(false)
const payCharge = ref<Charge | null>(null)
const payOpen = ref(false)
const chargeForm = reactive({ concept: 'Pensión', amount: '', due_on: '', installments: 1 })
const aidForm = reactive({ type: 'scholarship', percentage: '', amount: '', starts_on: '', ends_on: '', reason: '' })
const agreementForm = reactive({ title: '', signed_on: '', notes: '', schedule: '' })
const lateFeeForm = reactive({ as_of: '', percentage: 5, grace_days: 5, max_amount: '' })
const paymentForm = reactive({ amount: '', paid_on: '', method: 'Efectivo', reference: '' })
let timer: ReturnType<typeof setTimeout> | undefined

async function load() {
  loading.value = true
  try { const response = await billing.accounts({ q: query.value || undefined, page: page.value, per_page: 12 }); rows.value = response.data; meta.value = response.meta }
  catch (error) { show('No pudimos cargar caja', (error as Error).message, 'error') }
  finally { loading.value = false }
}
watch(query, () => { clearTimeout(timer); page.value = 1; timer = setTimeout(load, 300) })
onMounted(load)

function balance(item: BillingEnrollment) { return item.charges.reduce((sum, charge) => sum + charge.balance_cents, 0) }
function total(item: BillingEnrollment) { return item.charges.reduce((sum, charge) => sum + charge.amount_cents, 0) }
function nextDue(item: BillingEnrollment) { return item.charges.filter(charge => charge.balance_cents > 0).sort((a, b) => a.due_on.localeCompare(b.due_on))[0] }
function changePage(value: number) { page.value = value; load() }

async function openAccount(item: BillingEnrollment) {
  try { statement.value = (await billing.statement(item.id)).data; detailOpen.value = true }
  catch (error) { show('No pudimos abrir la cuenta', (error as Error).message, 'error') }
}
async function refreshStatement() {
  if (statement.value) statement.value = (await billing.statement(statement.value.enrollment_id)).data
  await load()
}
async function run(action: () => Promise<unknown>, title: string) {
  busy.value = true
  try { await action(); await refreshStatement(); show(title, 'La operación se completó correctamente.'); return true }
  catch (error) { show('No se pudo completar', (error as ApiValidationError).message, 'error'); return false }
  finally { busy.value = false }
}
async function createCharges() {
  if (!statement.value) return
  if (await run(() => billing.createCharges({ enrollment_id: statement.value!.enrollment_id, ...chargeForm }), 'Cuotas generadas')) Object.assign(chargeForm, { concept: 'Pensión', amount: '', due_on: '', installments: 1 })
}
async function createAid() {
  if (!statement.value) return
  if (await run(() => billing.createAid({ student_id: statement.value!.student.id, academic_year_id: rows.value.find(item => item.id === statement.value!.enrollment_id)?.academic_year_id, type: aidForm.type, percentage: aidForm.percentage || undefined, amount: aidForm.amount || undefined, starts_on: aidForm.starts_on, ends_on: aidForm.ends_on, reason: aidForm.reason }), 'Beneficio aprobado')) Object.assign(aidForm, { type: 'scholarship', percentage: '', amount: '', starts_on: '', ends_on: '', reason: '' })
}
function installments() {
  return agreementForm.schedule.split('\n').map(line => line.trim()).filter(Boolean).map((line) => {
    const [due_on, amount] = line.split(',').map(value => value?.trim())
    return { due_on, amount }
  })
}
async function createAgreement() {
  if (!statement.value) return
  if (await run(() => billing.createAgreement({ enrollment_id: statement.value!.enrollment_id, title: agreementForm.title, signed_on: agreementForm.signed_on, notes: agreementForm.notes || undefined, installments: installments() }), 'Convenio creado')) Object.assign(agreementForm, { title: '', signed_on: '', notes: '', schedule: '' })
}
async function applyLateFees() {
  if (!statement.value) return
  await run(() => billing.applyLateFees({ enrollment_id: statement.value!.enrollment_id, ...lateFeeForm, max_amount: lateFeeForm.max_amount || undefined }), 'Recargos procesados')
}
function preparePayment(charge: Charge) {
  payCharge.value = charge
  Object.assign(paymentForm, { amount: (charge.balance_cents / 100).toFixed(2), paid_on: todayLocal(), method: 'Efectivo', reference: '' })
  payOpen.value = true
}
async function registerPayment() {
  if (!payCharge.value) return
  if (await run(() => billing.pay(payCharge.value!.id, { ...paymentForm, request_id: crypto.randomUUID() }), 'Pago registrado')) payOpen.value = false
}
async function cancelCharge(charge: Charge) {
  const reason = await requestReason({ title: `Anular cuota · ${charge.concept}`, text: 'La cuota dejará de formar parte del saldo. Si tiene pagos, primero debes anularlos.', confirmLabel: 'Anular cuota', tone: 'danger', input: { label: 'Motivo de anulación', placeholder: 'Escribe el motivo', required: true, multiline: true } })
  if (!reason) return
  await run(() => billing.cancelCharge(charge.id, reason), 'Cuota anulada')
}
async function voidPayment(paymentId: number, code: string) {
  const reason = await requestReason({ title: `Anular pago ${code}`, text: 'El importe volverá al saldo de la cuota. La operación quedará auditada.', confirmLabel: 'Anular pago', tone: 'danger', input: { label: 'Motivo de anulación', placeholder: 'Escribe el motivo', required: true, multiline: true } })
  if (!reason) return
  await run(() => billing.voidPayment(paymentId, reason), 'Pago anulado')
}
async function revokeAid(id: number) {
  const reason = await requestReason({ title: 'Revocar beneficio', text: 'El beneficio no se aplicará a nuevas cuotas. Las cuotas existentes conservan su historial.', confirmLabel: 'Revocar beneficio', tone: 'danger', input: { label: 'Motivo de revocación', placeholder: 'Escribe el motivo', required: true, multiline: true } })
  if (!reason) return
  await run(() => billing.revokeAid(id, reason), 'Beneficio revocado')
}
async function downloadStatement() {
  if (!statement.value) return
  try { downloadBlob(await billing.statementPdf(statement.value.enrollment_id), `estado-cuenta-${statement.value.enrollment_id}.pdf`); show('Estado de cuenta descargado', statement.value.student.full_name) }
  catch (error) { show('No se pudo generar el PDF', (error as Error).message, 'error') }
}
async function downloadReceipt(id: number, code: string) {
  try { downloadBlob(await billing.receiptPdf(id), `recibo-${code}.pdf`); show('Recibo descargado', code) }
  catch (error) { show('No se pudo generar el recibo', (error as Error).message, 'error') }
}
</script>

<template>
  <div>
    <AppPageHeader title="Caja y pagos" description="Saldos, beneficios, convenios, vencimientos y registro de cobros.">
      <NuxtLink to="/billing-report" class="button button--secondary"><WalletCards :size="18" /> Ver reporte</NuxtLink>
    </AppPageHeader>
    <div class="toolbar"><div class="search-box"><Search :size="18" /><input v-model="query" placeholder="Buscar estudiante o documento"></div><span class="secondary">{{ meta?.total || 0 }} cuentas</span></div>
    <section class="card">
      <div v-if="loading" class="card-body"><div class="skeleton" style="height:320px" /></div>
      <div v-else-if="rows.length" class="table-wrap"><table class="data-table">
        <thead><tr><th>Estudiante</th><th>Matrícula</th><th>Cuotas</th><th>Total</th><th>Saldo</th><th>Próximo vencimiento</th><th /></tr></thead>
        <tbody><tr v-for="item in rows" :key="item.id">
          <td><div class="table-person"><div class="avatar"><CircleDollarSign :size="17" /></div><div><strong>{{ item.student?.full_name }}</strong><span>{{ item.student?.document }}</span></div></div></td>
          <td>{{ item.code }}</td><td>{{ item.charges.length }}</td><td>{{ money(total(item)) }}</td>
          <td><strong :class="balance(item) > 0 ? 'text-danger' : 'text-success'">{{ money(balance(item)) }}</strong></td>
          <td><span v-if="nextDue(item)">{{ date(nextDue(item)?.due_on) }}</span><span v-else class="badge badge--success">Al día</span></td>
          <td><button class="icon-button" title="Abrir cuenta" @click="openAccount(item)"><Eye :size="18" /></button></td>
        </tr></tbody>
      </table></div>
      <AppEmptyState v-else title="No hay cuentas" text="Las cuotas aparecerán cuando se generen para una matrícula." />
      <AppPagination :meta="meta" @change="changePage" />
    </section>

    <AppModal :open="detailOpen" :title="statement?.student.full_name || 'Estado de cuenta'" :description="statement?.student.document" @close="detailOpen = false">
      <div v-if="statement" class="finance-detail">
        <div class="summary-grid"><div><span>Base</span><strong>{{ money(statement.summary.base_cents) }}</strong></div><div><span>Beneficios</span><strong class="text-success">-{{ money(statement.summary.discount_cents) }}</strong></div><div><span>Recargos</span><strong>{{ money(statement.summary.late_fee_cents) }}</strong></div><div><span>Saldo</span><strong class="text-danger">{{ money(statement.summary.balance_cents) }}</strong></div></div>
        <div class="download-row"><button class="button button--secondary button--small" @click="downloadStatement"><Download :size="16" /> Estado de cuenta PDF</button></div>
        <section class="finance-section"><h3>Cuotas y pagos</h3><div v-if="statement.charges.length" class="charge-list"><article v-for="charge in statement.charges" :key="charge.id" :class="{cancelled:!!charge.cancelled_at}"><div><strong>{{ charge.concept }}</strong><span>{{ date(charge.due_on) }} · {{ charge.status_label }}<template v-if="charge.adjustments?.length"> · {{ charge.adjustments.map(item => item.reason).join(', ') }}</template><template v-if="charge.cancellation_reason"> · {{charge.cancellation_reason}}</template></span><div v-for="payment in charge.payments?.filter(item => !item.voided_at)" :key="payment.id" class="payment-row"><button class="receipt-link" @click="downloadReceipt(payment.id, payment.code)"><Download :size="13" /> {{ payment.code }} · {{ money(payment.amount_cents) }}</button><button v-if="can('billing.manage')" class="mini-danger" :title="`Anular ${payment.code}`" @click="voidPayment(payment.id,payment.code)"><RotateCcw :size="13"/> Anular</button></div></div><div><strong>{{ money(charge.balance_cents) }}</strong><button v-if="!charge.cancelled_at&&charge.balance_cents > 0 && can('billing.manage')" class="button button--small" @click="preparePayment(charge)"><HandCoins :size="15" /> Cobrar</button><button v-if="!charge.cancelled_at&&charge.paid_cents===0&&can('billing.manage')" class="icon-button danger" title="Anular cuota" @click="cancelCharge(charge)"><Ban :size="15"/></button></div></article></div><p v-else class="secondary">Aún no hay cuotas.</p></section>

        <template v-if="can('billing.manage')">
          <details class="finance-section"><summary><Plus :size="17" /> Generar cuotas</summary><form class="form-grid compact" @submit.prevent="createCharges"><div class="field"><label>Concepto</label><input v-model.trim="chargeForm.concept" required></div><div class="field"><label>Importe</label><input v-model="chargeForm.amount" inputmode="decimal" required></div><div class="field"><label>Primer vencimiento</label><input v-model="chargeForm.due_on" type="date" required></div><div class="field"><label>Número de cuotas</label><input v-model.number="chargeForm.installments" type="number" min="1" max="12" required></div><button class="button field--full" :disabled="busy">Generar cuotas</button></form></details>
          <details class="finance-section"><summary><BadgePercent :size="17" /> Aprobar beca o descuento</summary><form class="form-grid compact" @submit.prevent="createAid"><div class="field"><label>Tipo</label><select v-model="aidForm.type"><option value="scholarship">Beca</option><option value="discount">Descuento</option></select></div><div class="field"><label>Porcentaje</label><input v-model="aidForm.percentage" type="number" min="0.01" max="100" step="0.01" :disabled="!!aidForm.amount"></div><div class="field"><label>Importe fijo</label><input v-model="aidForm.amount" inputmode="decimal" :disabled="!!aidForm.percentage"></div><div class="field"><label>Desde</label><input v-model="aidForm.starts_on" type="date" required></div><div class="field"><label>Hasta</label><input v-model="aidForm.ends_on" type="date" required></div><div class="field field--full"><label>Motivo</label><input v-model.trim="aidForm.reason" required></div><button class="button field--full" :disabled="busy">Aprobar beneficio</button></form><div class="aid-list"><span v-for="aid in statement.financial_aids" :key="aid.id" class="aid-item"><span class="badge" :class="aid.revoked_at ? 'badge--danger' : 'badge--success'">{{ aid.type }} · {{ aid.percentage ? `${aid.percentage}%` : money(aid.amount_cents || 0) }}</span><button v-if="!aid.revoked_at" class="mini-danger" @click="revokeAid(aid.id)">Revocar</button></span></div></details>
          <details class="finance-section"><summary><WalletCards :size="17" /> Nuevo convenio de pago</summary><form class="form-grid compact" @submit.prevent="createAgreement"><div class="field"><label>Título</label><input v-model.trim="agreementForm.title" required></div><div class="field"><label>Fecha de firma</label><input v-model="agreementForm.signed_on" type="date" required></div><div class="field field--full"><label>Cuotas (fecha, importe; una por línea)</label><textarea v-model="agreementForm.schedule" placeholder="2026-04-15, 150.00&#10;2026-05-15, 150.00" required /></div><div class="field field--full"><label>Notas</label><input v-model.trim="agreementForm.notes"></div><button class="button field--full" :disabled="busy">Crear convenio</button></form></details>
          <details class="finance-section"><summary><CircleDollarSign :size="17" /> Procesar recargos por mora</summary><form class="form-grid compact" @submit.prevent="applyLateFees"><div class="field"><label>Fecha de corte</label><input v-model="lateFeeForm.as_of" type="date" required></div><div class="field"><label>Gracia (días)</label><input v-model.number="lateFeeForm.grace_days" type="number" min="0" max="90"></div><div class="field"><label>Porcentaje</label><input v-model.number="lateFeeForm.percentage" type="number" min="0.01" max="100" step="0.01"></div><div class="field"><label>Tope por cuota</label><input v-model="lateFeeForm.max_amount" inputmode="decimal"></div><button class="button field--full" :disabled="busy">Aplicar recargos pendientes</button></form></details>
        </template>
      </div>
    </AppModal>

    <AppModal :open="payOpen" :title="`Registrar pago · ${payCharge?.concept || ''}`" :description="payCharge ? `Saldo ${money(payCharge.balance_cents)}` : ''" @close="payOpen = false"><form @submit.prevent="registerPayment"><div class="form-grid"><div class="field"><label>Importe</label><input v-model="paymentForm.amount" inputmode="decimal" required></div><div class="field"><label>Fecha</label><input v-model="paymentForm.paid_on" type="date" required></div><div class="field"><label>Medio</label><select v-model="paymentForm.method"><option>Efectivo</option><option>Yape / Plin</option><option>Transferencia</option><option>Tarjeta</option></select></div><div class="field"><label>Referencia</label><input v-model.trim="paymentForm.reference"></div></div><div class="form-actions"><button type="button" class="button button--secondary" @click="payOpen = false">Cancelar</button><button class="button" :disabled="busy">Registrar pago</button></div></form></AppModal>
  </div>
</template>

<style scoped>
.text-danger{color:var(--danger)}.text-success{color:var(--primary)}.finance-detail{display:grid;gap:18px}.summary-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.summary-grid>div{display:grid;gap:4px;padding:12px;border:1px solid var(--line);border-radius:10px}.summary-grid span{color:var(--muted);font-size:12px}.download-row{display:flex;justify-content:flex-end}.finance-section{padding-top:16px;border-top:1px solid var(--line)}.finance-section h3{margin:0 0 10px;font-size:15px}.finance-section summary{display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer}.compact{margin-top:14px}.compact .button{justify-self:end}.charge-list{display:grid;gap:8px}.charge-list article{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px;border-radius:9px;background:var(--surface-soft)}.charge-list article.cancelled{opacity:.68}.charge-list article>div{display:grid;gap:3px}.charge-list article>div:last-child{display:flex;align-items:center;gap:10px}.charge-list span{color:var(--muted);font-size:12px}.payment-row,.aid-item{display:flex;align-items:center;gap:6px}.receipt-link,.mini-danger{display:flex;align-items:center;gap:4px;width:max-content;border:0;background:none;font-size:12px;cursor:pointer}.receipt-link{color:var(--primary)}.mini-danger{color:var(--danger);font-weight:700}.aid-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.aid-item{padding:3px;border:1px solid var(--line);border-radius:99px}@media(max-width:640px){.summary-grid{grid-template-columns:repeat(2,1fr)}.charge-list article{align-items:flex-start;flex-direction:column}.charge-list article>div:last-child{width:100%;justify-content:flex-end}}
</style>
