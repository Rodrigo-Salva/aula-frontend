import type { Enrollment } from '~/modules/enrollments/domain/enrollment.types'

export interface Charge {
  id: number
  concept: string
  due_on: string
  amount_cents: number
  base_amount_cents: number
  late_fee_cents: number
  financial_aid_id?: number | null
  payment_agreement_id?: number | null
  paid_cents: number
  balance_cents: number
  status_label: string
  cancelled_at?: string | null
  cancellation_reason?: string | null
  payments?: Payment[]
  adjustments?: { id: number, type: string, amount_cents: number, reason: string }[]
}

export interface Payment {
  id: number
  code: string
  charge_id: number
  amount_cents: number
  paid_on: string
  method: string
  reference?: string | null
  voided_at?: string | null
  void_reason?: string | null
}

export interface BillingEnrollment extends Enrollment {
  charges: Charge[]
}

export interface BillingTotal { method: string, amount_cents: number, payments_count: number }

export interface CashClosing {
  id: number
  closed_on: string
  closed_by: number
  closed_at: string
  totals: Record<string, { amount_cents: number, payments_count: number }>
  note?: string | null
  reopened_by?: number | null
  reopened_at?: string | null
  reopen_reason?: string | null
  is_closed: boolean
}

export interface BillingReport {
  filters: { from: string, to: string, method?: string }
  payments: { data: Payment[] }
  totals: BillingTotal[]
  debts: Charge[]
  closing: CashClosing | null
}

export interface FinancialAid {
  id: number
  student_id: number
  academic_year_id: number
  type: 'discount' | 'scholarship'
  percentage?: string | null
  amount_cents?: number | null
  starts_on: string
  ends_on: string
  reason: string
  revoked_at?: string | null
  revoke_reason?: string | null
}

export interface PaymentAgreement { id: number, title: string, signed_on: string, status: string, notes?: string | null }
export interface FinanceStatement {
  enrollment_id: number
  student: { id: number, full_name: string, document: string }
  charges: Charge[]
  financial_aids: FinancialAid[]
  payment_agreements: PaymentAgreement[]
  summary: { base_cents: number, discount_cents: number, late_fee_cents: number, balance_cents: number }
}
