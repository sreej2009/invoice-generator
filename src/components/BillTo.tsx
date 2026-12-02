import { useFormContext } from 'react-hook-form'
import { UserRound } from 'lucide-react'
import type { Invoice } from '../types/invoice'
import { Field } from './Field'
import { Section } from './Section'
import { StateSelect } from './StateSelect'
import { GSTIN_RULE } from './validation'

export function BillTo() {
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<Invoice>()
  const e = errors.customer

  return (
    <Section title="Bill To" icon={UserRound} hasError={!!e}>
      <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <Field label="Customer / Company Name" htmlFor="c-name" required error={e?.name?.message} className="@sm:col-span-2">
          <input
            id="c-name"
            className="field-input"
            aria-invalid={!!e?.name}
            placeholder="e.g. Carbelim Private Ltd"
            {...register('customer.name', {
              required: 'Customer name is required',
              validate: (v) => !!v.trim() || 'Customer name is required',
            })}
          />
        </Field>
        <Field label="GSTIN" htmlFor="c-gstin" error={e?.gstin?.message}>
          <input
            id="c-gstin"
            className="field-input uppercase"
            aria-invalid={!!e?.gstin}
            {...register('customer.gstin', GSTIN_RULE)}
          />
        </Field>
        <Field label="Phone" htmlFor="c-phone">
          <input id="c-phone" type="tel" className="field-input" {...register('customer.phone')} />
        </Field>
        <Field label="Address" htmlFor="c-address" className="@sm:col-span-2">
          <textarea id="c-address" rows={2} className="field-input resize-y" {...register('customer.address')} />
        </Field>
        <Field label="City" htmlFor="c-city">
          <input id="c-city" className="field-input" {...register('customer.city')} />
        </Field>
        <Field label="State" htmlFor="c-state" hint="Also sets Place of Supply">
          <StateSelect
            id="c-state"
            {...register('customer.state', {
              onChange: (ev) => {
                if (ev.target.value) setValue('meta.placeOfSupply', ev.target.value, { shouldDirty: true })
              },
            })}
          />
        </Field>
        <Field label="Pincode" htmlFor="c-pin">
          <input id="c-pin" inputMode="numeric" className="field-input" {...register('customer.pincode')} />
        </Field>
        <Field label="Email" htmlFor="c-email">
          <input id="c-email" type="email" className="field-input" {...register('customer.email')} />
        </Field>
      </div>
    </Section>
  )
}
