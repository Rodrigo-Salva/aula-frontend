import type { ApiClient } from '~/core/http/useApiClient'
import type { ApiItem, ApiList, ApiQuery } from '~/shared/api/contracts'
import type { BillingEnrollment, BillingReport, CashClosing, FinanceStatement } from '../domain/billing.types'

export const createBillingRepository = (api: ApiClient) => ({
  accounts: (query: ApiQuery) => api.request<ApiList<BillingEnrollment>>('/billing', { query }),
  report: (query: ApiQuery) => api.request<ApiItem<BillingReport>>('/billing-report', { query }),
  statement: (enrollmentId: number) => api.request<ApiItem<FinanceStatement>>(`/billing/${enrollmentId}/finance`),
  createCharges: (body: Record<string, unknown>) => api.request('/charges', { method: 'POST', body }),
  pay: (chargeId: number, body: Record<string, unknown>) => api.request(`/charges/${chargeId}/payments`, { method: 'POST', body }),
  cancelCharge: (chargeId: number, reason: string) => api.request(`/charges/${chargeId}/cancel`, { method: 'PATCH', body: { reason } }),
  voidPayment: (paymentId: number, reason: string) => api.request(`/payments/${paymentId}/void`, { method: 'PATCH', body: { reason } }),
  createAid: (body: Record<string, unknown>) => api.request('/financial-aids', { method: 'POST', body }),
  revokeAid: (id: number, reason: string) => api.request(`/financial-aids/${id}/revoke`, { method: 'PATCH', body: { reason } }),
  createAgreement: (body: Record<string, unknown>) => api.request('/payment-agreements', { method: 'POST', body }),
  applyLateFees: (body: Record<string, unknown>) => api.request('/late-fees/apply', { method: 'POST', body }),
  closeCash: (body: { closed_on: string, note?: string }) => api.request<ApiItem<CashClosing>>('/cash-closing', { method: 'POST', body }),
  reopenCash: (id: number, reason: string) => api.request<ApiItem<CashClosing>>(`/cash-closing/${id}/reopen`, { method: 'PATCH', body: { reason } }),
  statementPdf: (id: number) => api.request<Blob>(`/enrollments/${id}/statement.pdf`, { responseType: 'blob' }),
  receiptPdf: (id: number) => api.request<Blob>(`/payments/${id}/receipt.pdf`, { responseType: 'blob' }),
  exportCsv: (type: 'payments' | 'debts', query: ApiQuery) => api.request<Blob>('/billing-report/export', { query: { ...query, type }, responseType: 'blob' }),
})
