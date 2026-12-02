import type { Invoice, LineItem, TaxSettings } from '../types/invoice'

export const GST_PRESETS = [0, 5, 12, 18, 28] as const

/** Safe numeric read: blank / NaN inputs count as 0. */
export function num(v: unknown): number {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''))
  return Number.isFinite(n) ? n : 0
}

/** Round a rupee/paise value without binary floating point drift (1.005 -> 1.01). */
function roundPaise(paise: number): number {
  return Math.round(Number(paise.toPrecision(12)))
}

/** Rupees -> integer paise */
function toPaise(rupees: number): number {
  return roundPaise(rupees * 100)
}

const fromPaise = (p: number) => p / 100

export interface LineCalc {
  taxable: number // qty x rate (the "Amount" column)
  gstRate: number
  cgstRate: number
  sgstRate: number
  igstRate: number
  cgst: number
  sgst: number
  igst: number
  tax: number
  total: number // taxable + tax
}

export interface TaxLine {
  key: string
  label: string // e.g. "CGST9 (9%)"
  kind: 'CGST' | 'SGST' | 'IGST'
  rate: number
  amount: number
}

export interface InvoiceCalc {
  lines: LineCalc[]
  isInterState: boolean
  subtotal: number
  taxLines: TaxLine[]
  cgstTotal: number
  sgstTotal: number
  igstTotal: number
  taxTotal: number
  roundOff: number
  total: number
  balanceDue: number
}

/**
 * Intra-state (CGST + SGST) vs inter-state (IGST).
 * In auto mode it's inter-state when both states are known and differ.
 */
export function isInterState(businessState: string, placeOfSupply: string, tax: TaxSettings): boolean {
  if (tax.mode === 'intra') return false
  if (tax.mode === 'inter') return true
  const a = (businessState || '').trim().toLowerCase()
  const b = (placeOfSupply || '').trim().toLowerCase()
  return Boolean(a && b && a !== b)
}

interface LinePaise {
  taxable: number
  cgst: number
  sgst: number
  igst: number
}

function calcLinePaise(item: Pick<LineItem, 'qty' | 'rate' | 'gstRate'>, inter: boolean): LinePaise {
  const qty = num(item.qty)
  const rate = num(item.rate)
  const gst = Math.max(0, num(item.gstRate))
  const taxable = toPaise(qty * rate)
  if (inter) {
    return { taxable, cgst: 0, sgst: 0, igst: roundPaise((taxable * gst) / 100) }
  }
  const half = roundPaise((taxable * gst) / 200)
  return { taxable, cgst: half, sgst: half, igst: 0 }
}

export function calculateLine(item: Pick<LineItem, 'qty' | 'rate' | 'gstRate'>, inter: boolean): LineCalc {
  const p = calcLinePaise(item, inter)
  const gst = Math.max(0, num(item.gstRate))
  return {
    taxable: fromPaise(p.taxable),
    gstRate: gst,
    cgstRate: inter ? 0 : gst / 2,
    sgstRate: inter ? 0 : gst / 2,
    igstRate: inter ? gst : 0,
    cgst: fromPaise(p.cgst),
    sgst: fromPaise(p.sgst),
    igst: fromPaise(p.igst),
    tax: fromPaise(p.cgst + p.sgst + p.igst),
    total: fromPaise(p.taxable + p.cgst + p.sgst + p.igst),
  }
}

function rateLabel(r: number) {
  return String(Number(r.toFixed(3)))
}

export function calculateInvoice(
  inv: Pick<Invoice, 'items' | 'tax'> & { business: { state: string }; meta: { placeOfSupply: string } },
): InvoiceCalc {
  const inter = isInterState(inv.business.state, inv.meta.placeOfSupply, inv.tax)
  const items = inv.items ?? []
  const paise = items.map((it) => calcLinePaise(it, inter))
  const lines = items.map((it) => calculateLine(it, inter))

  let subtotal = 0
  let cgst = 0
  let sgst = 0
  let igst = 0
  // Group tax per GST rate so each slab gets its own line (CGST9, CGST2.5 ...)
  const byRate = new Map<number, { cgst: number; sgst: number; igst: number }>()
  paise.forEach((p, i) => {
    subtotal += p.taxable
    cgst += p.cgst
    sgst += p.sgst
    igst += p.igst
    const r = lines[i].gstRate
    if (r <= 0) return
    const g = byRate.get(r) ?? { cgst: 0, sgst: 0, igst: 0 }
    g.cgst += p.cgst
    g.sgst += p.sgst
    g.igst += p.igst
    byRate.set(r, g)
  })

  const rates = [...byRate.keys()].sort((a, b) => a - b)
  const taxLines: TaxLine[] = []
  if (inter) {
    for (const r of rates) {
      taxLines.push({ key: `IGST-${r}`, kind: 'IGST', rate: r, label: `IGST${rateLabel(r)} (${rateLabel(r)}%)`, amount: fromPaise(byRate.get(r)!.igst) })
    }
  } else {
    for (const r of rates) {
      const h = r / 2
      taxLines.push({ key: `CGST-${r}`, kind: 'CGST', rate: h, label: `CGST${rateLabel(h)} (${rateLabel(h)}%)`, amount: fromPaise(byRate.get(r)!.cgst) })
    }
    for (const r of rates) {
      const h = r / 2
      taxLines.push({ key: `SGST-${r}`, kind: 'SGST', rate: h, label: `SGST${rateLabel(h)} (${rateLabel(h)}%)`, amount: fromPaise(byRate.get(r)!.sgst) })
    }
  }

  const gross = subtotal + cgst + sgst + igst
  const rounded = inv.tax.roundOff ? Math.round(gross / 100) * 100 : gross
  const roundOff = rounded - gross

  return {
    lines,
    isInterState: inter,
    subtotal: fromPaise(subtotal),
    taxLines,
    cgstTotal: fromPaise(cgst),
    sgstTotal: fromPaise(sgst),
    igstTotal: fromPaise(igst),
    taxTotal: fromPaise(cgst + sgst + igst),
    roundOff: fromPaise(roundOff),
    total: fromPaise(rounded),
    balanceDue: fromPaise(rounded),
  }
}
