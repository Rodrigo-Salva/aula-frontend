const dateFormatter = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
const moneyFormatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export const formatDate = (value?: string | null) => {
  if (!value) return '—'
  return dateFormatter.format(new Date(value.length === 10 ? `${value}T12:00:00` : value))
}

export const formatMoney = (cents = 0) => moneyFormatter.format(cents / 100)
export const formatGrade = (level: string, value: number) => level === 'Inicial' ? `${value} años` : `${value}.°`
