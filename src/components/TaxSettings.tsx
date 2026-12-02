import { useFormContext, useWatch } from 'react-hook-form'
import { Percent } from 'lucide-react'
import type { Invoice, TaxMode } from '../types/invoice'
import type { InvoiceCalc } from '../utils/gst'
import { formatCurrency } from '../utils/format'
import { formatPlaceOfSupply } from '../data/states'
import { Section } from './Section'

const MODES: { value: TaxMode; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'intra', label: 'CGST + SGST' },
  { value: 'inter', label: 'IGST' },
]

export function TaxSettings({ calc }: { calc: InvoiceCalc }) {
  const { register, control } = useFormContext<Invoice>()
  const [mode, bizState, pos] = useWatch({ control, name: ['tax.mode', 'business.state', 'meta.placeOfSupply'] })

  return (
    <Section title="Tax" icon={Percent}>
      <fieldset>
        <legend className="field-label">GST type</legend>
        <div className="inline-flex rounded-md border border-slate-300 bg-white p-0.5">
          {MODES.map((m) => (
            <label
              key={m.value}
              className={`cursor-pointer rounded px-3 py-1 text-xs font-medium transition-colors ${
                mode === m.value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <input type="radio" value={m.value} className="sr-only" {...register('tax.mode')} />
              {m.label}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {mode === 'auto' ? (
            <>
              Business state <b>{bizState || '—'}</b>, place of supply <b>{formatPlaceOfSupply(pos) || '—'}</b> →{' '}
              <b className="text-slate-800">{calc.isInterState ? 'Inter-state (IGST)' : 'Intra-state (CGST + SGST)'}</b>
            </>
          ) : (
            <>Manually set to {calc.isInterState ? 'inter-state (IGST)' : 'intra-state (CGST + SGST)'}.</>
          )}
        </p>
      </fieldset>

      <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" className="size-4 accent-slate-900" {...register('tax.roundOff')} />
        Round off total to nearest rupee
      </label>

      <dl className="mt-4 space-y-1 rounded-md bg-slate-50 p-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-600">Subtotal</dt>
          <dd className="tabular-nums">{formatCurrency(calc.subtotal)}</dd>
        </div>
        {calc.taxLines.map((t) => (
          <div key={t.key} className="flex justify-between">
            <dt className="text-slate-600">{t.label}</dt>
            <dd className="tabular-nums">{formatCurrency(t.amount)}</dd>
          </div>
        ))}
        {calc.roundOff !== 0 && (
          <div className="flex justify-between">
            <dt className="text-slate-600">Round Off</dt>
            <dd className="tabular-nums">{formatCurrency(calc.roundOff)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-slate-200 pt-1 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatCurrency(calc.total)}</dd>
        </div>
      </dl>
    </Section>
  )
}
