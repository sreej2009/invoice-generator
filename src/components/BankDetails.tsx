import { useFormContext } from 'react-hook-form'
import { Landmark } from 'lucide-react'
import type { Invoice } from '../types/invoice'
import { Field } from './Field'
import { Section } from './Section'
import { GSTIN_RULE } from './validation'

export function BankDetails() {
  const {
    register,
    formState: { errors },
  } = useFormContext<Invoice>()
  const e = errors.bank
  return (
    <Section title="Bank Details" icon={Landmark} hasError={!!e} defaultOpen={false}>
      <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <Field label="Account Name" htmlFor="bk-name">
          <input id="bk-name" className="field-input" {...register('bank.accountName')} />
        </Field>
        <Field label="Bank Name" htmlFor="bk-bank">
          <input id="bk-bank" className="field-input" {...register('bank.bankName')} />
        </Field>
        <Field label="Account Number" htmlFor="bk-acc">
          <input id="bk-acc" className="field-input" {...register('bank.accountNumber')} />
        </Field>
        <Field label="IFSC" htmlFor="bk-ifsc">
          <input
            id="bk-ifsc"
            className="field-input uppercase"
            {...register('bank.ifsc', { setValueAs: (v: string) => (v ?? '').toUpperCase().trim() })}
          />
        </Field>
        <Field label="GSTIN" htmlFor="bk-gstin" error={e?.gstin?.message}>
          <input id="bk-gstin" className="field-input uppercase" aria-invalid={!!e?.gstin} {...register('bank.gstin', GSTIN_RULE)} />
        </Field>
      </div>
    </Section>
  )
}
