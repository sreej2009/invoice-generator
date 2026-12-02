import { useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import type { Invoice } from '../types/invoice'
import type { InvoiceCalc } from '../utils/gst'
import { formatDate, formatMoney, formatPercent, formatQty } from '../utils/format'
import { amountToIndianWords } from '../utils/numberToWords'
import { formatPlaceOfSupply } from '../data/states'
import { Totals } from './Totals'

const PAGE_W = 794 // 210mm @ 96dpi
const PAGE_H = 1123 // 297mm @ 96dpi

/**
 * Address block as in the reference:
 *   221 D/1,SATHY ROAD,  /  SARAVANAMPATTI.  /  COIMBATORE Tamil Nadu 641035  /  India
 * Address lines are printed as typed; city, state and pincode share one line.
 */
function addressLines(address: string, city: string, state: string, pincode: string, country?: string): string[] {
  const lines = (address ?? '').split('\n').map((l) => l.trim())
  lines.push([city, state, pincode].map((v) => (v ?? '').trim()).filter(Boolean).join(' '))
  if (country) lines.push(country.trim())
  return lines.filter(Boolean)
}

function KV({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="inv-kv">
      <span className="k">{k}</span>
      <span className="v">: {v}</span>
    </div>
  )
}

interface DocProps {
  invoice: Invoice
  calc: InvoiceCalc
  sheetRef?: Ref<HTMLDivElement>
}

/** The printable A4 invoice. Plain CSS classes (see index.css) so screen, PDF and print match. */
export function InvoiceDocument({ invoice, calc, sheetRef }: DocProps) {
  const { business: b, meta: m, customer: c, bank, signature } = invoice
  const items = invoice.items ?? []
  const inter = calc.isInterState

  const bizLines = addressLines(b.address, b.city, b.state, b.pincode, b.country)
  const custLines = addressLines(c.address, c.city, c.state, c.pincode)
  // Bank details are plain lines in the reference ("Bank :- ...", "Acc.no:...")
  const bankLines = (
    [
      ['Account Name: ', bank.accountName],
      ['Bank :- ', bank.bankName],
      ['GSTIN:', bank.gstin],
      ['Acc.no:', bank.accountNumber],
      ['IFSC:', bank.ifsc],
    ] as [string, string][]
  )
    .filter(([, v]) => v?.trim())
    .map(([k, v]) => k + v.trim())

  return (
    <div className="inv-page" id="invoice-print">
      <div className="inv-sheet" ref={sheetRef}>
        {/* Header */}
        <header className="inv-header" data-pdf-break>
          <div className="inv-company">
            {b.logo && <img src={b.logo} alt="" className="inv-logo" />}
            <div className="inv-company-text">
              <div className="inv-company-name">{b.name || 'Your Business Name'}</div>
              {bizLines.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
              {b.gstin && <div>GSTIN {b.gstin}</div>}
              {b.phone && <div>{b.phone}</div>}
              {b.email && <div>{b.email}</div>}
              {b.website && <div>{b.website}</div>}
            </div>
          </div>
          <div className="inv-title">TAX INVOICE</div>
        </header>

        {/* Invoice metadata */}
        <section className="inv-meta" data-pdf-break>
          <div>
            <KV k="Invoice No" v={m.number} />
            <KV k="Invoice Date" v={formatDate(m.date)} />
            <KV k="Terms" v={m.terms} />
            <KV k="Due Date" v={formatDate(m.dueDate)} />
            {m.poNumber && <KV k="P.O." v={m.poNumber} />}
          </div>
          <div>
            <KV k="Place Of Supply" v={formatPlaceOfSupply(m.placeOfSupply) || '—'} />
          </div>
        </section>

        {/* Bill To */}
        <section className="inv-billto" data-pdf-break>
          <div className="inv-band">Bill To</div>
          <div className="inv-billto-body">
            <div className="inv-billto-name">{c.name || '—'}</div>
            {custLines.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
            {c.gstin && <div>GSTIN {c.gstin}</div>}
            {c.phone && <div>{c.phone}</div>}
            {c.email && <div>{c.email}</div>}
          </div>
        </section>

        {/* Items */}
        <table className="inv-items">
          {/* Column widths measured from the reference (mm): 7.74 | 42.56 | 15.2 | 16.72 | 16.72 | 4 x 16.71 | 19.89.
              With IGST the two freed tax columns go to Item & Description. */}
          <colgroup>
            <col style={{ width: '4.03%' }} />
            <col style={{ width: inter ? '41.06%' : '23.06%' }} />
            <col style={{ width: '8.19%' }} />
            <col style={{ width: '9.01%' }} />
            <col style={{ width: '9.01%' }} />
            {inter ? (
              <>
                <col style={{ width: '9%' }} />
                <col style={{ width: '9%' }} />
              </>
            ) : (
              <>
                <col style={{ width: '9%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '9%' }} />
              </>
            )}
            <col style={{ width: '10.7%' }} />
          </colgroup>
          <thead data-pdf-break>
            <tr className="top">
              <th rowSpan={2} className="ctr">
                S. NO
              </th>
              <th rowSpan={2}>Item &amp; Description</th>
              <th rowSpan={2} className="hsn">
                HSN<wbr />
                /SAC
              </th>
              <th rowSpan={2} className="num">
                Qty
              </th>
              <th rowSpan={2} className="num">
                Rate
              </th>
              {inter ? (
                <th colSpan={2} className="grp">
                  IGST
                </th>
              ) : (
                <>
                  <th colSpan={2} className="grp">
                    CGST
                  </th>
                  <th colSpan={2} className="grp">
                    SGST
                  </th>
                </>
              )}
              <th rowSpan={2} className="num">
                Amount
              </th>
            </tr>
            <tr className="sub">
              <th className="num">%</th>
              <th className="num">Amt</th>
              {!inter && (
                <>
                  <th className="num">%</th>
                  <th className="num">Amt</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr data-pdf-break>
                <td colSpan={inter ? 8 : 10} className="inv-empty">
                  No items added
                </td>
              </tr>
            )}
            {items.map((it, i) => {
              const l = calc.lines[i]
              if (!l) return null
              return (
                <tr key={it.id ?? i} data-pdf-break>
                  <td className="ctr">{i + 1}</td>
                  <td className="item">
                    <div className="inv-item-name">{it.name}</div>
                    {it.description && <div className="inv-item-desc">{it.description}</div>}
                  </td>
                  <td className="hsn">{it.hsn}</td>
                  <td className="num">
                    {formatQty(Number(it.qty))}
                    {it.unit && <div>{it.unit}</div>}
                  </td>
                  <td className="num">{formatMoney(Number(it.rate))}</td>
                  {inter ? (
                    <>
                      <td className="num">{formatPercent(l.igstRate)}</td>
                      <td className="num">{formatMoney(l.igst)}</td>
                    </>
                  ) : (
                    <>
                      <td className="num">{formatPercent(l.cgstRate)}</td>
                      <td className="num">{formatMoney(l.cgst)}</td>
                      <td className="num">{formatPercent(l.sgstRate)}</td>
                      <td className="num">{formatMoney(l.sgst)}</td>
                    </>
                  )}
                  <td className="num">{formatMoney(l.taxable)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {/* Footer */}
        <section className="inv-footer" data-pdf-break>
          <div className="inv-footer-left">
            <div className="inv-label">Total In Words</div>
            <div className="inv-words">{amountToIndianWords(calc.total)}</div>

            {invoice.notes?.trim() && (
              <>
                <div className="inv-label muted">Notes</div>
                <div className="inv-notes">{invoice.notes}</div>
              </>
            )}

            {bankLines.length > 0 && (
              <div className="inv-bank">
                {bankLines.map((l) => (
                  <div key={l}>{l}</div>
                ))}
              </div>
            )}
          </div>
          <div className="inv-footer-right">
            <Totals calc={calc} />
            <div className="inv-sign">
              <div className="inv-sign-name">{signature.name}</div>
              <div className="inv-sign-img">{signature.image && <img src={signature.image} alt="Signature" />}</div>
              <div>Authorized Signature</div>
            </div>
          </div>
        </section>
      </div>
      <div className="inv-page-no">1</div>
    </div>
  )
}

/** Scales the 794px A4 page down to fit its column, so the app never scrolls horizontally. */
function ScaledPage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [height, setHeight] = useState(1123)

  useLayoutEffect(() => {
    const o = outer.current
    const n = inner.current
    if (!o || !n) return
    const update = () => {
      setScale(Math.min(1, o.clientWidth / PAGE_W))
      setHeight(n.offsetHeight)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(o)
    ro.observe(n)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={outer} className="w-full">
      <div
        className="preview-frame"
        data-multipage={height > PAGE_H + 2}
        style={{ width: PAGE_W * scale, height: height * scale }}
      >
        <div ref={inner} className="preview-scaler" style={{ width: PAGE_W, transform: `scale(${scale})` }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export function InvoicePreview(props: DocProps) {
  return (
    <ScaledPage>
      <InvoiceDocument {...props} />
    </ScaledPage>
  )
}
