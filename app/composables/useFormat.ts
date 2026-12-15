import { formatDate, formatGrade, formatMoney } from '~/shared/utils/format'

export function useFormat() {
  return { date: formatDate, money: formatMoney, grade: formatGrade }
}
