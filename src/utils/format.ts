import type { PaymentTerms } from '../types/invoice'

const moneyFmt = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 4680 -> "4,680.00" (Indian digit grouping) */
export function formatMoney(n: number): string {
  return moneyFmt.format(Number.isFinite(n) ? n : 0)
}

/** 4680 -> "₹4,680.00" */
export function formatCurrency(n: number): string {
  const v = Number.isFinite(n) ? n : 0
  return (v < 0 ? '-₹' : '₹') + moneyFmt.format(Math.abs(v))
}

export function formatQty(n: number): string {
  return moneyFmt.format(Number.isFinite(n) ? n : 0)
}

/** 9 -> "9%", 2.5 -> "2.5%" */
export function formatPercent(n: number): string {
  const v = Number.isFinite(n) ? n : 0
  return `${Number(v.toFixed(3))}%`
}

/** "2026-09-13" -> "13/09/2026" */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso || ''
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function addDays(iso: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return iso
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export const PAYMENT_TERMS: PaymentTerms[] = ['Due on Receipt', 'Net 7', 'Net 15', 'Net 30', 'Net 45', 'Net 60', 'Custom']

/** Days until due for a payment term, or null for Custom. */
export function termDays(terms: PaymentTerms): number | null {
  if (terms === 'Due on Receipt') return 0
  const m = /^Net (\d+)$/.exec(terms)
  return m ? Number(m[1]) : null
}
