import { useFormContext } from 'react-hook-form'
import { FileText } from 'lucide-react'
import type { Invoice, PaymentTerms } from '../types/invoice'
import { PAYMENT_TERMS, addDays, termDays } from '../utils/format'
import { Field } from './Field'
import { Section } from './Section'
import { StateSelect } from './StateSelect'

export function InvoiceDetails() {
  const {
    register,
    setValue,
    getValues,
    formState: { errors },
  } = useFormContext<Invoice>()
  const e = errors.meta

  // Keep the due date in sync with the invoice date + payment terms.
  function syncDueDate() {
    const days = termDays(getValues('meta.terms'))
    if (days !== null) setValue('meta.dueDate', addDays(getValues('meta.date'), days), { shouldDirty: true })
  }

  return (
    <Section title="Invoice Details" icon={FileText} hasError={!!e}>
      <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <Field label="Invoice Number" htmlFor="m-num" required error={e?.number?.message}>
          <input
            id="m-num"
            className="field-input"
            aria-invalid={!!e?.number}
            {...register('meta.number', {
              required: 'Invoice number is required',
              validate: (v) => !!v.trim() || 'Invoice number is required',
            })}
          />
        </Field>
        <Field label="Invoice Date" htmlFor="m-date" required error={e?.date?.message}>
          <input
            id="m-date"
            type="date"
            className="field-input"
            aria-invalid={!!e?.date}
            {...register('meta.date', { required: 'Invoice date is required', onChange: syncDueDate })}
          />
        </Field>
        <Field label="Terms" htmlFor="m-terms">
          <select id="m-terms" className="field-input" {...register('meta.terms', { onChange: syncDueDate })}>
            {PAYMENT_TERMS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Due Date" htmlFor="m-due" error={e?.dueDate?.message}>
          <input
            id="m-due"
            type="date"
            className="field-input"
            aria-invalid={!!e?.dueDate}
            {...register('meta.dueDate', {
              validate: (v, all) => !v || !all.meta.date || v >= all.meta.date || 'Due date cannot be before invoice date',
              onChange: () => {
                // A manually picked due date that doesn't match the terms becomes "Custom".
                const days = termDays(getValues('meta.terms') as PaymentTerms)
                if (days === null) return
                if (addDays(getValues('meta.date'), days) !== getValues('meta.dueDate')) setValue('meta.terms', 'Custom')
              },
            })}
          />
        </Field>
        <Field label="P.O. Number" htmlFor="m-po">
          <input id="m-po" className="field-input" {...register('meta.poNumber')} />
        </Field>
        <Field label="Place of Supply" htmlFor="m-pos">
          <StateSelect id="m-pos" withCodes {...register('meta.placeOfSupply')} />
        </Field>
      </div>
    </Section>
  )
}
