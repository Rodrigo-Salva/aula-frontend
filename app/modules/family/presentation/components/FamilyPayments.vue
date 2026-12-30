<script setup lang="ts">
import { CircleDollarSign, Download } from '@lucide/vue'
import { downloadBlob } from '~/shared/utils/download'
import { useFamilyGateway } from '../../application/useFamilyGateway'
import type { FamilyEnrollment, FamilyPayment } from '../../domain/family.types'
import { accountSummary } from '../../domain/portal'

const props = defineProps<{ enrollments: FamilyEnrollment[] }>()
const family = useFamilyGateway()
const { show } = useToast()
const { date, money } = useFormat()
const account = computed(() => accountSummary(props.enrollments))
const tones = { Pagada: 'badge--success', Pendiente: 'badge--warning', Vencida: 'badge--danger', Anulada: '' }

async function receipt(payment: FamilyPayment) {
  try {
    downloadBlob(await family.receiptPdf(payment.id), `recibo-${payment.code}.pdf`)
    show('Recibo descargado', payment.code)
  }
  catch (error) { show('No se pudo descargar el recibo', (error as Error).message, 'error') }
}
</script>

<template>
  <template v-if="account.charges.length">
    <div class="card-body totals">
      <div><span>Saldo pendiente</span><strong>{{ money(account.pending) }}</strong></div>
      <div :class="{ overdue: account.overdue }"><span>Vencido</span><strong>{{ money(account.overdue) }}</strong></div>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Concepto</th><th>Vence</th><th>Importe</th><th>Saldo</th><th>Estado</th><th>Recibos</th></tr></thead>
        <tbody>
          <tr v-for="charge in account.charges" :key="charge.id">
            <td><strong>{{ charge.concept }}</strong></td>
            <td>{{ date(charge.due_on) }}</td>
            <td>{{ money(charge.amount_cents) }}</td>
            <td>{{ money(charge.balance_cents) }}</td>
            <td><span class="badge" :class="tones[charge.status_label]">{{ charge.status_label }}</span></td>
            <td>
              <div class="receipts">
                <template v-for="payment in charge.payments" :key="payment.id">
                  <button class="button button--secondary button--small" :aria-label="`Descargar recibo ${payment.code}`" @click="receipt(payment)">
                    <Download :size="14" /> {{ date(payment.paid_on) }} · {{ money(payment.amount_cents) }}<template v-if="payment.voided_at"> (anulado)</template>
                  </button>
                </template>
                <span v-if="!charge.payments?.length" class="secondary">—</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
  <AppEmptyState v-else title="No hay cuotas registradas" text="Cuando el colegio genere cuotas aparecerán aquí."><CircleDollarSign /></AppEmptyState>
</template>

<style scoped>
.totals{display:flex;flex-wrap:wrap;gap:14px}.totals>div{display:grid;gap:4px;min-width:180px;padding:14px 16px;border-radius:12px;background:var(--primary-soft)}.totals span{color:var(--muted);font-size:12px}.totals strong{font-size:20px}.totals .overdue{background:var(--danger-soft);color:var(--danger)}.receipts{display:flex;flex-direction:column;align-items:flex-start;gap:5px}
</style>
