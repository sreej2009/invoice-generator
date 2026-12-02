// modern-screenshot renders the real DOM via SVG foreignObject; unlike html-to-image it
// does not shrink font sizes (which changed line wrapping vs. the preview).
import { domToCanvas } from 'modern-screenshot'
import { jsPDF } from 'jspdf'

const A4_W_MM = 210
const A4_H_MM = 297
/** Page margins of the reference invoice (Zoho: 0.55in left, 0.4in right, 0.7in top/bottom). */
const MARGIN = { left: 13.97, right: 10.16, top: 17.78, bottom: 17.78 }
const BOX_W = A4_W_MM - MARGIN.left - MARGIN.right // 185.87mm
const BOX_H = A4_H_MM - MARGIN.top - MARGIN.bottom // 261.44mm
const LINE_RGB = 158 // #9e9e9e box border
const LINE_W = 0.26 // mm

/**
 * Y positions (CSS px from the top of `sheet`) where a page may be cut:
 * the bottom edge of every element marked with `data-pdf-break`
 * (table rows, header blocks, the totals footer ...). This keeps rows intact.
 */
function collectBreakpoints(sheet: HTMLElement): number[] {
  const rect = sheet.getBoundingClientRect()
  const scale = rect.width / sheet.offsetWidth || 1 // the preview may be CSS-scaled
  const points = new Set<number>()
  sheet.querySelectorAll<HTMLElement>('[data-pdf-break]').forEach((el) => {
    const r = el.getBoundingClientRect()
    points.add(Math.round((r.bottom - rect.top) / scale))
  })
  return [...points].sort((a, b) => a - b)
}

async function waitForImages(el: HTMLElement) {
  const imgs = Array.from(el.querySelectorAll('img'))
  await Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))))
}

/**
 * Render the invoice sheet (the bordered box inside the A4 page) to a real A4 PDF and download it.
 * Each page gets the full-height box and a page number, like the reference.
 */
export async function downloadInvoicePdf(sheet: HTMLElement, filename: string): Promise<void> {
  if (document.fonts?.ready) await document.fonts.ready
  await waitForImages(sheet)

  const width = sheet.offsetWidth
  const height = sheet.offsetHeight
  const pxPerMm = width / BOX_W
  const pageHpx = Math.floor(BOX_H * pxPerMm)

  // Sharp text (2.5x) but stay under browser canvas limits for very long invoices.
  const pixelRatio = Math.max(1, Math.min(2.5, 30000 / height))
  const canvas = await domToCanvas(sheet, {
    scale: pixelRatio,
    backgroundColor: '#ffffff',
    width,
    height,
    // The outer box is drawn by jsPDF on every page instead (keeps layout: border stays, just invisible)
    style: { transform: 'none', margin: '0', borderColor: 'transparent' },
  })
  const ratio = canvas.width / width

  // Decide page cuts in CSS px, always between rows / blocks.
  const breaks = collectBreakpoints(sheet)
  const slices: [number, number][] = []
  let start = 0
  while (start < height - 1) {
    const limit = start + pageHpx
    let end: number
    if (height <= limit + 1) {
      end = height
    } else {
      const candidates = breaks.filter((b) => b > start + 40 && b <= limit)
      end = candidates.length ? candidates[candidates.length - 1] : limit
    }
    slices.push([start, end])
    start = end
  }

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  slices.forEach(([s, e], i) => {
    const sy = Math.round(s * ratio)
    const sh = Math.min(canvas.height - sy, Math.round((e - s) * ratio))
    const page = document.createElement('canvas')
    page.width = canvas.width
    page.height = Math.max(1, sh)
    const ctx = page.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, page.width, page.height)
    ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, 0, canvas.width, sh)
    if (i > 0) pdf.addPage('a4', 'portrait')
    const hMm = Math.min(BOX_H, sh / ratio / pxPerMm)
    pdf.addImage(page.toDataURL('image/png'), 'PNG', MARGIN.left, MARGIN.top, BOX_W, hMm, undefined, 'FAST')

    pdf.setDrawColor(LINE_RGB)
    pdf.setLineWidth(LINE_W)
    // Full-height page box
    const h = LINE_W / 2
    pdf.rect(MARGIN.left + h, MARGIN.top + h, BOX_W - LINE_W, BOX_H - LINE_W, 'S')
    // Close the table where a long invoice continues on the next page
    if (i < slices.length - 1) pdf.line(MARGIN.left, MARGIN.top + hMm - h, MARGIN.left + BOX_W, MARGIN.top + hMm - h)

    // Page number below the box, bottom-right
    pdf.setFontSize(8)
    pdf.setTextColor(108, 113, 138)
    pdf.text(String(i + 1), A4_W_MM - MARGIN.right - 1.8, 284.8, { align: 'right' })
  })

  pdf.save(filename)
}

export function pdfFileName(invoiceNumber: string): string {
  const safe = (invoiceNumber || 'invoice').trim().replace(/[\\/:*?"<>|]+/g, '-')
  return `${safe || 'invoice'}.pdf`
}
