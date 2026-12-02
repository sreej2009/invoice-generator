import type { InvoiceCalc } from '../utils/gst'
import { formatCurrency, formatMoney } from '../utils/format'

/** Right-hand totals block of the printed invoice. Only applicable taxes are listed. */
export function Totals({ calc }: { calc: InvoiceCalc }) {
  return (
    <table className="inv-totals">
      <tbody>
        <tr>
          <td>Sub Total</td>
          <td>{formatMoney(calc.subtotal)}</td>
        </tr>
        {calc.taxLines.map((t) => (
          <tr key={t.key}>
            <td>{t.label}</td>
            <td>{formatMoney(t.amount)}</td>
          </tr>
        ))}
        {calc.roundOff !== 0 && (
          <tr>
            <td>Round Off</td>
            <td>{formatMoney(calc.roundOff)}</td>
          </tr>
        )}
        <tr className="total">
          <td>Total</td>
          <td>{formatCurrency(calc.total)}</td>
        </tr>
        <tr className="balance">
          <td>Balance Due</td>
          <td>{formatCurrency(calc.balanceDue)}</td>
        </tr>
      </tbody>
    </table>
  )
}
